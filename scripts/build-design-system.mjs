// Usage: npm run design   Rebuild theme.json and preview.html from tokens.json, and check contrast.
import path from "node:path";
import YAML from "yaml";
import { ROOT, readText, writeJson, writeText } from "./lib/repo.mjs";
import { tokens, buildTheme } from "./lib/theme.mjs";
import { pageSvg, htmlPage, esc } from "./lib/mock.mjs";

const t = tokens(), c = t.color, dir = path.join(ROOT, "design-system");
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
  return .2126 * r + .7152 * g + .0722 * b;
};
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };

// Text needs 4.5:1 on tiles and on the page. Chart marks need 3:1 on tiles.
const rules = [
  ...["primary", "secondary", "helper"].map((k) => [`text.${k}`, c.text[k], 4.5, [c.surface.layer, c.surface.page]]),
  ["brand.primaryStrong", c.brand.primaryStrong, 4.5, [c.surface.layer, c.surface.page]],
  ...Object.entries(c.status).map(([k, v]) => [`status.${k}`, v, 4.5, [c.surface.layer, c.surface.page]]),
  ["brand.primary", c.brand.primary, 3, [c.surface.layer]], ["brand.secondary", c.brand.secondary, 4.5, [c.surface.layer, c.surface.page]],
  ...c.categorical.map((v, i) => [`categorical ${i + 1}`, v, 3, [c.surface.layer]]),
];
let failed = 0;
const rows = rules.map(([name, hex, min, surfaces]) => {
  const worst = Math.min(...surfaces.map((s) => contrast(hex, s))), ok = worst >= min;
  if (!ok) { failed++; console.log(`FAIL   ${name} ${hex}: ${worst.toFixed(2)}:1, needs ${min}:1`); }
  return `<tr><td><span class="chip" style="background:${hex}"></span></td><td>${name}</td><td>${hex}</td><td>${worst.toFixed(1)}:1</td><td>${min === 4.5 ? "Text and marks" : "Marks only"}</td></tr>`;
}).join("");

writeJson(path.join(dir, "theme.json"), buildTheme(t));
const kinds = { kpis: "cardVisual", exceptions: "tableEx", detail: "tableEx", trend: "lineChart", hero: "lineChart", header: "textbox", aging: "columnChart", variance: "barChart" };
const { layouts } = YAML.parse(readText(path.join(dir, "layouts.yaml")));
const sample = Object.entries(layouts).map(([name, l]) => {
  const placements = Object.keys(l.regions).flatMap((r) => {
    if (r === "header") return { id: "page_title", region: r, kind: "textbox", text: "Page question", subtitle: "Scope and unit" };
    if (r === "filters") return { id: r, region: r, kind: "slicer", title: "Filter", field_bindings: "x[Filter]" };
    if (r === "rail") return [1, 2, 3].map((slot) => ({ id: `${r}${slot}`, region: r, kind: "slicer", title: `Filter ${slot}`, field_bindings: "x[Filter]", slot, of: 3 }));
    const kind = kinds[r] ?? "barChart", many = ["x[Metric A]", "x[Metric B]", "x[Metric C]", "x[Metric D]"];
    return { id: r, region: r, kind, title: r, subtitle: "", field_bindings: ["cardVisual", "tableEx"].includes(kind) ? many : { Category: "x[Month]", Y: kind === "lineChart" ? many.slice(0, 2) : many.slice(0, 1) } };
  });
  return `<div><h3>${esc(name)}</h3><p>${esc(l.use_when)}</p>${pageSvg({ name, layout_contract: { canvas: t.canvas, grid: { columns: 12, rows: 12, regions: l.regions }, placements } }, t)}</div>`;
}).join("");
const sizes = Object.entries(t.font.sizePt).map(([k, v]) => `<tr><td style="font-size:${v * 4 / 3}px;${/Title|Value/.test(k) && !/Sub/.test(k) ? "font-weight:600" : ""}">Revenue 84,077</td><td>${k}</td><td>${v} pt</td></tr>`).join("");
writeText(path.join(dir, "preview.html"), htmlPage(`${t.name} design system`, "Generated from tokens.json and layouts.yaml. Layout shapes are placeholders and show no data.",
  `<h2>Colors</h2><div class="scroll"><table><tr><th></th><th>Token</th><th>Hex</th><th>Lowest contrast</th><th>Use</th></tr>${rows}</table></div><h2>Type</h2><div class="scroll"><table>${sizes}</table></div><h2>Layouts</h2><div class="grid">${sample}</div>`, t));
console.log(`${failed ? "FAILED" : "OK"}     theme.json and preview.html written, ${rules.length} colors checked, ${failed} below the contrast limit`);
if (!failed) console.log("NEXT   npm run theme -- --all   to push the theme into existing reports");
process.exit(failed ? 1 : 0);
