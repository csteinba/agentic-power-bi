// Turn design-system/tokens.json into a Power BI theme and register it in reports.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { ROOT, readJson, writeJson } from "./repo.mjs";

export const tokens = () => readJson(path.join(ROOT, "design-system", "tokens.json"));
const solid = (color) => ({ solid: { color } });

export function buildTheme(t = tokens()) {
  const { brand, text, surface, status, categorical, sequential, diverging } = t.color;
  const { body, strong, sizePt } = t.font;
  const pad = t.tile.padding;
  const border = [{ show: true, color: solid(surface.border), radius: t.tile.radius, width: t.tile.borderWidth }];
  const axis = { show: true, fontFamily: body, fontSize: sizePt.axis, labelColor: solid(text.secondary), showAxisTitle: false };
  const legend = [{ show: true, position: "Top", fontFamily: body, fontSize: sizePt.axis, labelColor: solid(text.secondary), showTitle: false }];
  const bars = (multi) => ({ "*": {
    labels: [{ show: true, fontFamily: body, fontSize: sizePt.axis, color: solid(text.secondary) }],
    valueAxis: [{ show: false, gridlineShow: false, showAxisTitle: false }],
    categoryAxis: [{ ...axis, innerPadding: 30, gridlineShow: false }],
    legend: multi ? legend : [{ show: false }],
  } });
  const grid = { "*": {
    columnHeaders: [{ autoSizeColumnWidth: true, columnAdjustment: "growToFit", fontFamily: strong, fontSize: sizePt.body, backColor: solid(surface.border), fontColor: solid(text.primary) }],
    values: [{ fontFamily: body, fontSize: sizePt.body, backColorPrimary: solid(surface.layer), backColorSecondary: solid(surface.rowAlt), fontColorPrimary: solid(text.primary), fontColorSecondary: solid(text.primary) }],
  } };
  const theme = {
    $schema: "https://raw.githubusercontent.com/microsoft/powerbi-desktop-samples/main/Report%20Theme%20JSON%20Schema/reportThemeSchema-2.153.json",
    name: "",
    dataColors: [...categorical, brand.secondary, brand.primaryStrong],
    good: status.positive, neutral: status.warning, bad: status.negative,
    maximum: diverging.high, center: diverging.middle, minimum: diverging.low, null: surface.border,
    firstLevelElements: text.primary, secondLevelElements: text.secondary, thirdLevelElements: surface.border, fourthLevelElements: text.helper,
    background: surface.layer, secondaryBackground: surface.page, tableAccent: brand.primary,
    textClasses: {
      callout: { fontSize: sizePt.kpiValue, fontFace: strong, color: text.primary },
      title: { fontSize: sizePt.visualTitle, fontFace: strong, color: text.primary },
      header: { fontSize: sizePt.visualTitle, fontFace: strong, color: text.primary },
      label: { fontSize: sizePt.body, fontFace: body, color: text.primary },
    },
    visualStyles: {
      "*": { "*": {
        background: [{ show: true, color: solid(surface.layer), transparency: 0 }],
        border, dropShadow: [{ show: t.tile.shadow }],
        padding: [{ top: pad, bottom: pad, left: pad, right: pad }],
        title: [{ fontFamily: strong, fontSize: sizePt.visualTitle, fontColor: solid(text.primary), titleWrap: true }],
        subTitle: [{ fontFamily: body, fontSize: sizePt.visualSubtitle, fontColor: solid(text.secondary), titleWrap: true }],
      } },
      page: { "*": {
        background: [{ color: solid(surface.page), transparency: 0 }],
        outspacePane: [{ backgroundColor: solid(surface.layer), foregroundColor: solid(text.primary), transparency: 0, border: true, borderColor: solid(surface.border) }],
        filterCard: [
          { $id: "Applied", backgroundColor: solid(brand.primarySoft), foregroundColor: solid(text.primary), transparency: 0, border: true, borderColor: solid(brand.primary) },
          { $id: "Available", backgroundColor: solid(surface.layer), foregroundColor: solid(text.primary), transparency: 0, border: true, borderColor: solid(surface.border) },
        ],
      } },
      // Type-specific entries below protect visuals that break under the wildcard padding.
      textbox: { "*": { padding: [{ top: 0, bottom: 0, left: 0, right: 0 }], background: [{ show: false }], border: [{ show: false }], title: [{ show: false }] } },
      ...Object.fromEntries(["shape", "image", "actionButton", "pageNavigator", "bookmarkNavigator"].map((v) => [v, { "*": {
        padding: [{ top: 0, bottom: 0, left: 0, right: 0 }], background: [{ show: false }], border: [{ show: false }],
      } }])),
      cardVisual: { "*": {
        value: [{ $id: "default", fontFamily: strong, fontSize: sizePt.kpiValue }],
        label: [{ $id: "default", show: true, fontFamily: body, fontSize: sizePt.kpiLabel }],
        title: [{ show: false }],
      } },
      slicer: { "*": {
        header: [{ fontFamily: strong, textSize: 10, fontColor: solid(text.primary) }],
        items: [{ fontFamily: body, textSize: 10, fontColor: solid(text.primary), padding: 2 }],
        title: [{ show: false }], padding: [{ top: 0, bottom: 0, left: 0, right: 0 }],
      } },
      tableEx: grid, pivotTable: grid,
      barChart: bars(false), columnChart: bars(false), clusteredBarChart: bars(true), clusteredColumnChart: bars(true),
      lineChart: { "*": {
        lineStyles: [{ strokeWidth: 2, lineChartType: "linear", areaShow: false }],
        labels: [{ show: false }], legend,
        categoryAxis: [{ ...axis, gridlineShow: false }],
        valueAxis: [{ ...axis, gridlineShow: true, gridlineStyle: "solid", gridlineColor: solid(surface.border) }],
      } },
    },
  };
  // Desktop caches themes by file name, so the name carries a content hash.
  const hash = crypto.createHash("sha256").update(JSON.stringify({ ...theme, sequential })).digest("hex").slice(0, 10);
  theme.name = `${t.name}-${hash}.json`;
  return theme;
}

/** Write the current theme into a .Report folder and point report.json at it. */
export function applyTheme(reportDir) {
  const theme = buildTheme();
  const t = tokens();
  const folder = path.join(reportDir, "StaticResources", "RegisteredResources");
  if (fs.existsSync(folder)) {
    for (const f of fs.readdirSync(folder)) if (f.startsWith(`${t.name}-`) && f !== theme.name) fs.rmSync(path.join(folder, f));
  }
  writeJson(path.join(folder, theme.name), theme);
  const file = path.join(reportDir, "definition", "report.json");
  const report = readJson(file);
  report.themeCollection ??= {};
  report.themeCollection.customTheme = {
    name: theme.name,
    reportVersionAtImport: report.themeCollection.baseTheme?.reportVersionAtImport ?? { visual: "2.11.0", report: "3.4.0", page: "2.3.1" },
    type: "RegisteredResources",
  };
  report.resourcePackages ??= [];
  let pack = report.resourcePackages.find((p) => p.name === "RegisteredResources");
  if (!pack) report.resourcePackages.push((pack = { name: "RegisteredResources", type: "RegisteredResources", items: [] }));
  pack.items = [...pack.items.filter((i) => i.type !== "CustomTheme"), { name: theme.name, path: theme.name, type: "CustomTheme" }];
  writeJson(file, report);
  return theme.name;
}
