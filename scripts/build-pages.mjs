// Usage: npm run build:pages -- <slug> [--force]
// Writes the first version of every page from the approved spec. After that, edit the PBIR directly.
import fs from "node:fs";
import path from "node:path";
import { locate, readSpec, readModel, resolveField, readJson, writeJson, reportCli, die, rel } from "./lib/repo.mjs";
import { tokens, applyTheme } from "./lib/theme.mjs";
import { placementBox } from "./lib/layout.mjs";
import { factory, idFor, color, num, VISUAL_SCHEMA } from "./lib/pbir.mjs";

const args = process.argv.slice(2);
const force = args.includes("--force");
const loc = locate(args.find((a) => !a.startsWith("--")));
const { meta, brief, briefError } = readSpec(loc.spec);
if (briefError || !brief) die(`No readable Design Brief in ${rel(loc.spec)}. ${briefError ?? ""}`);
if (meta.status !== "approved") die(`${rel(loc.spec)} has status "${meta.status}". Pages are built from an approved spec only.`);

const t = tokens();
const model = readModel(loc.model);
const pagesDir = path.join(loc.report, "definition", "pages");
const pages = readJson(path.join(pagesDir, "pages.json"));
const existing = fs.readdirSync(pagesDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
const built = existing.filter((id) => fs.existsSync(path.join(pagesDir, id, "visuals")));
if (built.length && !force) die(`This report already has ${built.length} built page(s). Edit the PBIR files, or pass --force to rebuild and lose manual changes.`);

const colorMap = new Map((brief.color_map ?? []).map((c) => [c.measure, c.color]));
const field = (ref) => { const f = resolveField(model, ref); if (f.error) die(f.error); return f; };
const skipped = [], order = [];

// Remove what is replaced: the blank scaffold page, or every page after --force.
for (const id of existing) fs.rmSync(path.join(pagesDir, id), { recursive: true });

for (const page of brief.pages) {
  const id = idFor(loc.slug, page.name);
  const { canvas, grid, placements } = page.layout_contract;
  order.push(id);
  writeJson(path.join(pagesDir, id, "page.json"), {
    $schema: "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json",
    name: id, displayName: page.name, displayOption: "FitToPage", height: canvas.height, width: canvas.width,
    objects: { background: [{ properties: { color: color(t.color.surface.page), transparency: num(0) } }] },
  });
  placements.forEach((p, index) => {
    const make = factory[p.kind];
    if (!make) { skipped.push(`${page.name} / ${p.id} (${p.kind})`); return; }
    const b = p.field_bindings;
    const f = { all: [b ?? []].flat().filter((x) => typeof x === "string").map(field) };
    if (b && typeof b === "object" && !Array.isArray(b)) for (const [k, v] of Object.entries(b)) f[k] = [v].flat().map(field);
    const colorOf = (m) => colorMap.get(`${m.table}[${m.field}]`) ?? t.color.brand.primary;
    const visualId = idFor(loc.slug, page.name, p.id);
    const z = (index + 1) * 1000;
    writeJson(path.join(pagesDir, id, "visuals", visualId, "visual.json"), {
      $schema: VISUAL_SCHEMA,
      name: visualId,
      position: { ...placementBox(canvas, grid, p), z, tabOrder: z },
      visual: make(p, f, { t, colorOf }),
    });
  });
  console.log(`PAGE   ${page.name}  ->  ${id}`);
}
writeJson(path.join(pagesDir, "pages.json"), { ...pages, pageOrder: order, activePageName: order[0] });
console.log(`THEME  ${applyTheme(loc.report)}`);

const result = reportCli(["validate", loc.report]);
console.log(`CLI    validate: ${result.json?.data?.result ?? result.raw.slice(0, 400)}`);
if (skipped.length) console.log(`TODO   Author these with the powerbi-report-cli skill:\n       ${skipped.join("\n       ")}`);
console.log(`NEXT   npm run check -- ${loc.slug}`);
process.exit(result.code ?? 0);
