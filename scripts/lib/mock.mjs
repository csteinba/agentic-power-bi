// Draw a spec page as an HTML wireframe. Shapes are placeholders and never show data.
import { placementBox } from "./layout.mjs";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const label = (ref) => String(ref).replace(/^.*?\[(.*)\]$/, "$1");
const WAVE = [.42, .36, .5, .55, .62, .58, .52, .48, .6, .66, .8, .92];

function body(p, box, t) {
  const c = t.color, top = 64, pad = 16, w = box.width - 2 * pad, h = box.height - top - pad;
  const b = p.field_bindings, list = (v) => [v ?? []].flat();
  if (p.kind === "cardVisual") {
    const items = list(b), cw = box.width / items.length;
    return items.map((m, i) => `<g transform="translate(${i * cw},0)">${i ? `<line x1="0" y1="16" x2="0" y2="${box.height - 16}" stroke="${c.surface.border}"/>` : ""}
      <rect x="24" y="${box.height / 2 - 34}" width="${cw * .42}" height="26" fill="${c.brand.primarySoft}"/><text x="24" y="${box.height / 2 + 24}" class="s">${esc(label(m))}</text></g>`).join("");
  }
  if (p.kind === "lineChart") {
    const line = (k) => WAVE.map((v, i) => `${pad + 40 + (i * (w - 50)) / 11},${top + h - 26 - v * k * (h - 40)}`).join(" ");
    const ys = list(b?.Y);
    return [0, .33, .66, 1].map((g) => `<line x1="${pad + 40}" x2="${pad + w}" y1="${top + 14 + g * (h - 40)}" y2="${top + 14 + g * (h - 40)}" stroke="${c.surface.border}"/>`).join("")
      + (ys[1] ? `<polyline points="${line(.8)}" fill="none" stroke="${c.brand.secondary}" stroke-width="2.5" stroke-dasharray="7 5"/>` : "")
      + `<polyline points="${line(1)}" fill="none" stroke="${c.brand.primary}" stroke-width="3"/><text x="${pad + 40}" y="${top + h}" class="s">${esc(label(list(b?.Category)[0]))}</text>`;
  }
  if (/bar/i.test(p.kind)) {
    const n = 8, step = (h - 6) / n;
    return Array.from({ length: n }, (_, i) => `<rect x="${pad}" y="${top + i * step + step * .3}" width="110" height="${step * .4}" fill="${c.surface.border}"/><rect x="${pad + 130}" y="${top + i * step + step * .15}" width="${(w - 150) * (1 - i * .11)}" height="${step * .7}" fill="${c.brand.primary}"/>`).join("");
  }
  if (/column/i.test(p.kind)) {
    const step = w / 12;
    return WAVE.map((v, i) => `<rect x="${pad + i * step + step * .2}" y="${top + h - v * h}" width="${step * .6}" height="${v * h}" fill="${c.brand.primary}"/>`).join("");
  }
  if (["pivotTable", "tableEx"].includes(p.kind)) {
    const cols = Array.isArray(b) ? b : [...list(b?.Rows), ...list(b?.Columns), ...list(b?.Values)], cw = w / Math.max(cols.length, 1), rows = Math.max(1, Math.floor((h - 34) / 34));
    return `<rect x="${pad}" y="${top}" width="${w}" height="32" fill="${c.surface.border}"/>` + cols.map((m, i) => `<text x="${pad + 10 + i * cw}" y="${top + 22}" class="s b">${esc(label(m))}</text>`).join("")
      + Array.from({ length: rows }, (_, r) => cols.map((_, i) => `<rect x="${pad + 10 + i * cw}" y="${top + 45 + r * 34}" width="${cw * (i ? .35 : .55)}" height="11" fill="${c.surface.border}"/>`).join("")).join("");
  }
  return `<rect x="${pad}" y="${top}" width="${w}" height="${Math.max(h, 10)}" fill="${c.brand.primarySoft}"/><text x="${pad + 14}" y="${top + 28}" class="s">${esc(p.kind)}</text>`;
}

export function pageSvg(page, t) {
  const { canvas, grid, placements } = page.layout_contract, c = t.color;
  const tiles = placements.map((p) => {
    const box = placementBox(canvas, grid, p);
    const open = `<g transform="translate(${box.x},${box.y})">`;
    if (p.kind === "textbox") return `${open}<text y="${p.id === "page_title" ? 30 : 18}" class="${p.id === "page_title" ? "h" : "s"}">${esc(p.text)}</text>${p.subtitle ? `<text y="56" class="s">${esc(p.subtitle)}</text>` : ""}</g>`;
    const frame = `<rect width="${box.width}" height="${box.height}" fill="${c.surface.layer}" stroke="${c.surface.border}"/>`;
    if (p.kind === "slicer") return `${open}${frame}<text x="12" y="24" class="s b">${esc(p.title ?? label(p.field_bindings))}</text><text x="12" y="50" class="s">${esc(p.default ?? "All")}</text><path d="M${box.width - 28} 40l7 8 7-8" fill="none" stroke="${c.text.secondary}" stroke-width="2"/></g>`;
    const head = p.kind === "cardVisual" ? "" : `<text x="16" y="30" class="t">${esc(p.title)}</text><text x="16" y="52" class="s">${esc(p.subtitle)}</text>`;
    return `${open}${frame}${head}${body(p, box, t)}</g>`;
  }).join("\n");
  return `<svg viewBox="0 0 ${canvas.width} ${canvas.height}" role="img" aria-label="Wireframe of ${esc(page.name)}"><rect width="100%" height="100%" fill="${c.surface.page}"/>${tiles}</svg>`;
}

export const htmlPage = (title, intro, content, t) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>
body{margin:0;background:#fff;color:${t.color.text.primary};font:16px/1.5 "Segoe UI",system-ui,sans-serif}
main{max-width:1240px;margin:0 auto;padding:40px 24px 64px}
h1{font-size:28px;font-weight:600;margin:0 0 8px}h2{font-size:20px;font-weight:600;margin:48px 0 12px}p{margin:0 0 16px;max-width:70ch;color:${t.color.text.secondary}}
svg{display:block;width:100%;height:auto;border:1px solid ${t.color.surface.border}}
svg text{font-family:"Segoe UI",system-ui,sans-serif;fill:${t.color.text.primary}}
svg .h{font-size:27px;font-weight:600}svg .t{font-size:17px;font-weight:600}svg .s{font-size:15px;fill:${t.color.text.secondary}}svg .b{font-weight:600;fill:${t.color.text.primary}}
table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:8px 16px 8px 0;border-bottom:1px solid ${t.color.surface.border};vertical-align:middle}
.chip{display:inline-block;width:72px;height:32px;vertical-align:middle;border:1px solid ${t.color.surface.border}}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr));gap:32px}h3{font-size:16px;font-weight:600;margin:0 0 4px}
.scroll{overflow-x:auto}
</style></head><body><main><h1>${esc(title)}</h1><p>${intro}</p>${content}</main></body></html>
`;
export { esc };
