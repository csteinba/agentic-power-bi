// Usage: npm run check -- <slug> [--model]
// Static checks on the model and the report. --model checks the model only.
// Rendering, refresh and DAX results still need Power BI Desktop.
import fs from "node:fs";
import path from "node:path";
import { locate, readSpec, readModel, resolveField, readJson, readText, reportCli, walk, rel } from "./lib/repo.mjs";
import { tokens, buildTheme } from "./lib/theme.mjs";
import { factory } from "./lib/pbir.mjs";

const args = process.argv.slice(2);
const modelOnly = args.includes("--model");
const loc = locate(args.find((a) => !a.startsWith("--")));
const errors = [], warnings = [];
const err = (rule, m) => errors.push(`${rule}  ${m}`), warn = (rule, m) => warnings.push(`${rule}  ${m}`);

// ---- Model ----------------------------------------------------------------
const model = readModel(loc.model);
for (const t of Object.values(model.tables)) {
  if (!t.hidden && !t.description) err("M01", `Table ${t.name} has no description (state the grain)`);
  if (/^(LocalDateTable|DateTableTemplate)_/.test(t.name)) err("M02", `Auto date table ${t.name}: turn off auto date/time`);
  for (const m of Object.values(t.measures)) {
    if (!m.description) err("M03", `Measure [${m.name}] has no description`);
    if (!m.formatString) err("M04", `Measure [${m.name}] has no format string`);
    if (!m.displayFolder) warn("M05", `Measure [${m.name}] has no display folder`);
    // Names like "cells" are reserved words in DAX. The underscore avoids the whole class of errors.
    for (const v of m.expression.matchAll(/\bVAR\s+(\w+)/gi)) if (!v[1].startsWith("_")) err("M06", `[${m.name}]: DAX variable ${v[1]} must start with an underscore`);
    if (/[^/]\/(?![/*])/.test(m.expression.replace(/"[^"]*"|'[^']*'|\[[^\]]*\]/g, ""))) warn("M07", `[${m.name}] divides with "/". Use DIVIDE unless the denominator is a constant`);
  }
  for (const c of Object.values(t.columns)) if (/\bkey$/i.test(c.name) && !c.hidden) err("M08", `Key column ${t.name}[${c.name}] is visible`);
}
if (/crossFilteringBehavior:\s*bothDirections/.test(model.relationships)) warn("M09", "A relationship filters in both directions. The spec must say why");
for (const f of walk(path.join(loc.model, "definition"), (n) => n.endsWith(".tmdl"))) {
  if (/(password|pwd|accountkey|sharedaccesssignature|client_?secret)\s*=/i.test(readText(f))) err("M10", `Possible credential in ${rel(f)}`);
}
if (fs.existsSync(loc.tests)) {
  const measures = Object.values(model.tables).flatMap((t) => Object.keys(t.measures));
  const queries = readJson(loc.tests).tests.map((t) => t.query).join("\n");
  for (const m of measures) if (!queries.includes(`[${m}]`)) warn("M11", `[${m}] has no test in ${rel(loc.tests)}`);
} else err("M11", `${rel(loc.tests)} is missing`);

// ---- Report ---------------------------------------------------------------
if (!modelOnly) {
  const { meta, brief } = readSpec(loc.spec);
  const cli = reportCli(["validate", loc.report]);
  const diagnostics = cli.json?.data?.diagnostics ?? {};
  if (!cli.json) err("R01", `Report CLI gave no result: ${cli.raw.slice(0, 300)}`);
  // CLI 0.5.0 ignores visualContainerObjects.padding and assumes 8/8. Our slicers use 0/0 and need 60 px.
  const clip = diagnostics.PBIR_SLICER_HEADER_MAY_CLIP;
  if (clip) clip.items = clip.items.filter(({ file }) => {
    const v = readJson(file), pad = v.visual.visualContainerObjects?.padding?.[0]?.properties;
    const px = (side) => parseFloat(pad?.[side]?.expr?.Literal?.Value ?? 8);
    return v.position.height < 60 + px("top") + px("bottom");
  });
  for (const [code, d] of Object.entries(diagnostics)) {
    if (!d.items.length) continue;
    const line = `${code} (${d.items.length}x): ${d.items[0].message}`;
    d.severity === "error" ? err("R01", line) : warn("R01", line);
  }
  const theme = buildTheme();
  const active = readJson(path.join(loc.report, "definition", "report.json")).themeCollection?.customTheme?.name;
  if (active !== theme.name) err("R02", `Theme ${active ?? "none"} is not the current design system (${theme.name}). Run npm run theme -- ${loc.slug}`);

  const allowed = new Set(JSON.stringify(tokens().color).match(/#[0-9a-f]{6}/gi).map((c) => c.toLowerCase()));
  const native = new Set([...Object.keys(factory), ...(reportCli(["catalog", "list"]).raw.match(/"[a-zA-Z0-9]+"/g) ?? []).map((s) => s.slice(1, -1))]);
  const pageDirs = walk(path.join(loc.report, "definition", "pages"), (f) => path.basename(f) === "page.json").map(path.dirname);
  const pageNames = pageDirs.map((d) => readJson(path.join(d, "page.json")).displayName);
  for (const p of brief?.pages ?? []) if (!pageNames.includes(p.name)) err("R03", `Page "${p.name}" from the spec is not in the report`);
  for (const dir of pageDirs) {
    const page = readJson(path.join(dir, "page.json"));
    const visuals = walk(path.join(dir, "visuals"), (f) => path.basename(f) === "visual.json").map(readJson);
    if (!visuals.length) err("R03", `Page "${page.displayName}" is empty`);
    const boxes = [];
    for (const v of visuals) {
      const vis = v.visual;
      if (!vis) continue; // visual groups
      const at = `${page.displayName} / ${vis.visualType} ${v.name}`;
      const raw = JSON.stringify(v);
      const vco = vis.visualContainerObjects ?? {};
      const decorative = ["shape", "image", "actionButton", "pageNavigator", "bookmarkNavigator"].includes(vis.visualType);
      if (!native.has(vis.visualType) && !(meta.custom_visuals ?? []).some((c) => vis.visualType.toLowerCase().includes(String(c).toLowerCase()))) err("R04", `${at}: custom visual is not approved in the spec`);
      if (!vco.general?.[0]?.properties?.altText) err("R05", `${at}: alt text missing`);
      if (!decorative && !["textbox", "slicer", "cardVisual"].includes(vis.visualType) && !vco.title?.[0]?.properties?.text) err("R06", `${at}: title missing`);
      for (const hex of new Set(raw.match(/#[0-9a-f]{6}\b/gi) ?? [])) if (!allowed.has(hex.toLowerCase())) err("R07", `${at}: ${hex} is not a design token`);
      const refs = [...raw.matchAll(/"(Column|Measure)":\{"Expression":\{"SourceRef":\{"Entity":"([^"]+)"\}\},"Property":"([^"]+)"\}/g)];
      for (const [, kind, table, prop] of refs) {
        const hit = resolveField(model, `${table}[${prop}]`);
        if (hit.error) err("R08", `${at}: ${hit.error}`);
        else if (hit.kind !== kind) err("R08", `${at}: ${table}[${prop}] is a ${hit.kind}, bound as ${kind}`);
      }
      if (!decorative && !v.isHidden) {
        const p = v.position;
        for (const o of boxes) if (p.x < o.x + o.width && o.x < p.x + p.width && p.y < o.y + o.height && o.y < p.y + p.height) err("R09", `${at} overlaps ${o.name}`);
        boxes.push({ ...p, name: `${vis.visualType} ${v.name}` });
      }
    }
  }
}
warnings.forEach((m) => console.log(`WARN   ${m}`));
errors.forEach((m) => console.log(`FAIL   ${m}`));
console.log(`${errors.length ? "FAILED" : "OK"}     ${loc.slug}${modelOnly ? " (model only)" : ""}: ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
