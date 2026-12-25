// Usage: npm run check:spec -- <slug>
// Mechanical checks on _brief/report-spec.md. Bindings are checked once the model exists.
import { locate, readSpec, readModel, resolveField, bindingsOf, rel } from "./lib/repo.mjs";
import { tokens } from "./lib/theme.mjs";
import { cellsOf, placementBox } from "./lib/layout.mjs";
import { requiredRoles } from "./lib/pbir.mjs";

const loc = locate(process.argv[2]);
const { meta, body, brief, briefError } = readSpec(loc.spec);
const errors = [], warnings = [];
const err = (m) => errors.push(m), warn = (m) => warnings.push(m);

if (!["draft", "approved"].includes(meta.status)) err('Front matter needs status: draft or status: approved');
if (meta.status === "approved" && !meta.approved_on) err("An approved spec needs approved_on");
if (/\{\{.*?\}\}|\bTBD\b|<[a-z][^>\n]*\.\.\.>/.test(body)) err("The spec still contains placeholders");
for (const heading of ["Audience and decision", "Questions", "Metrics", "Sources and grain", "Acceptance values", "Out of scope", "Design contract"]) {
  if (!new RegExp(`^## ${heading}`, "m").test(body)) err(`Section "## ${heading}" is missing`);
}
if (briefError) err(`Design Brief is not valid YAML: ${briefError}`);
if (!brief) err("The fenced yaml block starting with 'Design Brief:' is missing");

if (brief) {
  if (brief.generated_by !== "powerbi-report-cli" || brief.contract_version === undefined) err("Design Brief needs generated_by: powerbi-report-cli and contract_version");
  const model = loc.model ? readModel(loc.model) : null;
  const modelReady = model && Object.values(model.tables).some((t) => Object.keys(t.measures).length);
  const t = tokens();
  const palette = new Set(JSON.stringify(t.color).match(/#[0-9a-f]{6}/gi).map((c) => c.toLowerCase()));
  for (const c of brief.color_map ?? []) {
    if (!palette.has(String(c.color).toLowerCase())) err(`color_map: ${c.color} for ${c.measure} is not a design token`);
  }
  if ((brief.pages ?? []).length > 1 && !brief.navigation_model) err("A multi-page report needs navigation_model");

  for (const page of brief.pages ?? []) {
    const at = (m) => `[${page.name}] ${m}`;
    const { canvas, grid, placements = [], space_audit: audit } = page.layout_contract ?? {};
    if (!canvas || !grid?.regions || !placements.length) { err(at("layout_contract needs canvas, grid.regions and placements")); continue; }
    for (const k of ["width", "height", "margin", "gutter", "snap"]) if (!Number.isInteger(canvas[k])) err(at(`canvas.${k} must be a whole number`));

    const owner = new Map();
    for (const [name, box] of Object.entries(grid.regions)) {
      const [c1, r1, c2, r2] = box;
      if (c1 < 1 || r1 < 1 || c2 > grid.columns + 1 || r2 > grid.rows + 1 || c1 >= c2 || r1 >= r2) { err(at(`Region ${name} lies outside the grid`)); continue; }
      for (const cell of cellsOf(box)) {
        if (owner.has(cell)) { err(at(`Regions ${owner.get(cell)} and ${name} overlap`)); break; }
        owner.set(cell, name);
      }
      if (!placements.some((p) => p.region === name)) err(at(`Region ${name} has no placement`));
    }
    const empty = (100 * (grid.columns * grid.rows - owner.size)) / (grid.columns * grid.rows);
    if (empty > 15) err(at(`${empty.toFixed(0)}% of the grid is empty (limit 15%)`));
    if (!audit?.balance_rationale) err(at("space_audit.balance_rationale is missing"));

    const title = placements.filter((p) => p.id === "page_title");
    if (title.length !== 1 || !title[0].text) err(at("Exactly one page_title placement with text is required"));
    const ids = placements.map((p) => p.id);
    for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) err(at(`Placement id ${id} is used twice`));

    for (const p of placements) {
      if (!grid.regions[p.region]) { err(at(`${p.id}: region ${p.region} is not defined`)); continue; }
      const box = placementBox(canvas, grid, p);
      if (p.kind === "slicer" && (p.slicer_type ?? "dropdown") === "dropdown" && box.height < 64) err(at(`${p.id}: dropdown slicers need 64 px height, got ${box.height}`));
      if (p.kind === "textbox") continue;
      if (!bindingsOf(p).length) err(at(`${p.id}: field_bindings missing`));
      for (const role of requiredRoles[p.kind] ?? []) if (!p.field_bindings?.[role]) err(at(`${p.id}: ${p.kind} needs role ${role}`));
      if (p.kind !== "slicer") {
        for (const k of ["purpose", "title", "alt_text"]) if (!p[k] && !(k === "title" && p.kind === "cardVisual")) err(at(`${p.id}: ${k} missing`));
        if (/bar|column/i.test(p.kind) && !p.sort_policy) err(at(`${p.id}: sort_policy missing`));
        if (/^(pie|donut|gauge|funnel|treemap)/i.test(p.kind)) warn(at(`${p.id}: ${p.kind} is discouraged by design-system/DESIGN.md`));
        if (/deneb|html/i.test(p.kind) && !(meta.custom_visuals ?? []).length) err(at(`${p.id}: list the custom visual under custom_visuals in the front matter`));
      }
      if (modelReady) for (const ref of bindingsOf(p)) { const f = resolveField(model, ref); if (f.error) err(at(`${p.id}: ${f.error}`)); }
    }
    const visuals = placements.filter((p) => !["textbox", "slicer"].includes(p.kind)).length;
    if (visuals > 8) warn(at(`${visuals} data visuals. Split the page above 8.`));
  }
  if (!modelReady) warn("The model has no measures yet, so bindings were not checked. Run this again after the model phase.");
}
warnings.forEach((m) => console.log(`WARN   ${m}`));
errors.forEach((m) => console.log(`FAIL   ${m}`));
console.log(`${errors.length ? "FAILED" : "OK"}     ${rel(loc.spec)}: ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
