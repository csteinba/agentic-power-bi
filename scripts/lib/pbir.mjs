// PBIR visual factory. Each function returns the `visual` object for one placement.
// Formatting that the theme already covers is left out on purpose.
import crypto from "node:crypto";

export const VISUAL_SCHEMA = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.9.0/schema.json";
export const idFor = (...parts) => crypto.createHash("sha256").update(parts.join("|")).digest("hex").slice(0, 20);

const lit = (value) => ({ expr: { Literal: { Value: value } } });
export const str = (v) => lit(`'${String(v).replace(/'/g, "''")}'`);
export const num = (v) => lit(`${v}D`);
export const int = (v) => lit(`${v}L`);
export const bool = (v) => lit(String(v));
export const color = (hex) => ({ solid: { color: str(hex) } });
const one = (properties, selector) => [selector ? { properties, selector } : { properties }];
const byDefault = { id: "default" };

const fieldExpr = (f) => ({ [f.kind]: { Expression: { SourceRef: { Entity: f.table } }, Property: f.field } });
export const queryRef = (f) => `${f.table}.${f.field}`;
const project = (f, extra = {}) => ({ field: fieldExpr(f), queryRef: queryRef(f), nativeQueryRef: f.field, ...extra });
const role = (fields, extra) => ({ projections: fields.map((f) => project(f, extra)) });

const chrome = (p, extra = {}) => ({
  ...(p.title ? { title: one({ show: bool(true), text: str(p.title) }) } : {}),
  ...(p.subtitle ? { subTitle: one({ show: bool(true), text: str(p.subtitle) }) } : {}),
  general: one({ altText: str(p.alt_text ?? p.purpose ?? p.title ?? p.id) }),
  ...extra,
});
const padding = (v) => one({ top: num(v), bottom: num(v), left: num(v), right: num(v) });

function textbox(p, _f, { t }) {
  const isTitle = p.id === "page_title";
  const run = (value, face, pt, hex) => ({
    textRuns: [{ value, textStyle: { fontFamily: face, fontSize: `${pt}pt`, color: hex } }], horizontalTextAlignment: "left",
  });
  const paragraphs = [run(p.text, isTitle ? t.font.strong : t.font.body, isTitle ? t.font.sizePt.pageTitle : t.font.sizePt.body, t.color.text.primary)];
  if (p.subtitle) paragraphs.push(run(p.subtitle, t.font.body, t.font.sizePt.pageSubtitle, t.color.text.secondary));
  return {
    visualType: "textbox",
    objects: { general: [{ properties: { paragraphs } }] },
    visualContainerObjects: {
      background: one({ show: bool(false) }), border: one({ show: bool(false) }), padding: padding(0),
      general: one({ altText: str(p.alt_text ?? p.text) }),
    },
  };
}

function slicer(p, f, { t }) {
  const [field] = f.all;
  const objects = {
    data: one({ mode: str({ dropdown: "Dropdown", list: "Basic", between: "Between" }[p.slicer_type] ?? "Dropdown") }),
    header: one({ show: bool(true), text: str(p.title ?? field.field) }),
  };
  if (p.single_select) objects.selection = one({ strictSingleSelect: bool(true) });
  if (p.default !== undefined) {
    const values = [p.default].flat().map((v) => ({ Literal: { Value: typeof v === "number" ? `${v}L` : `'${String(v).replace(/'/g, "''")}'` } }));
    objects.general = one({ filter: { filter: {
      Version: 2,
      From: [{ Name: "s", Entity: field.table, Type: 0 }],
      Where: [{ Condition: { In: {
        Expressions: [{ Column: { Expression: { SourceRef: { Source: "s" } }, Property: field.field } }],
        Values: values.map((v) => [v]),
      } } }],
    } } });
  }
  return {
    visualType: "slicer",
    query: { queryState: { Values: role([field]) } },
    objects,
    visualContainerObjects: {
      background: one({ show: bool(true), color: color(t.color.surface.layer), transparency: num(0) }),
      padding: padding(0), title: one({ show: bool(false) }), general: one({ altText: str(p.alt_text ?? `Filter by ${p.title ?? field.field}`) }),
    },
    drillFilterOtherVisuals: true,
  };
}

function cardVisual(p, f, { t }) {
  const { kpiValue, kpiLabel } = t.font.sizePt;
  return {
    visualType: "cardVisual",
    query: { queryState: { Data: role(f.all) } },
    objects: {
      value: one({ fontSize: num(kpiValue), fontColor: color(t.color.text.primary) }, byDefault),
      label: one({ show: bool(true), fontSize: num(kpiLabel), fontColor: color(t.color.text.secondary) }, byDefault),
      outline: one({ show: bool(false) }, byDefault),
      padding: one({ paddingUniform: num(8) }, byDefault),
      layout: one({
        paddingUniform: num(0), style: str("Table"), customizeLines: bool(true), gridlineWidth: num(1),
        gridlineColor: color(t.color.surface.border), gridlineTransparency: num(0), gridlineStyle: str("solid"),
      }, byDefault),
    },
    visualContainerObjects: { padding: padding(8), ...chrome({ ...p, title: null, subtitle: null }) },
    drillFilterOtherVisuals: true,
  };
}

const sortBy = (field, direction) => ({ sort: [{ field: fieldExpr(field), direction }], isDefaultSort: false });
function sortFor(p, category, value) {
  if (p.sort_policy === "value_desc") return sortBy(value, "Descending");
  if (p.sort_policy === "value_asc") return sortBy(value, "Ascending");
  return sortBy(category, "Ascending");
}

const cartesian = (visualType) => (p, f, { t, colorOf }) => {
  const [category] = f.Category, values = f.Y, multi = values.length > 1 || Boolean(f.Series);
  const objects = {};
  if (!f.Series) {
    // Colors are literals: ThemeDataColor is unreliable with metadata selectors.
    objects.dataPoint = multi
      ? values.map((v) => ({ properties: { fill: color(colorOf(v)) }, selector: { metadata: queryRef(v) } }))
      : one({ defaultColor: color(colorOf(values[0])) });
  }
  if (visualType === "lineChart") {
    const dashed = values.filter((v) => (p.dashed ?? []).includes(`${v.table}[${v.field}]`));
    if (dashed.length) objects.lineStyles = dashed.map((v) => ({ properties: { lineStyle: str("dashed") }, selector: { metadata: queryRef(v) } }));
  }
  objects.legend = one({ show: bool(multi), ...(multi ? { position: str("Top"), showTitle: bool(false) } : {}) });
  return {
    visualType,
    query: {
      queryState: {
        Category: { projections: [project(category, { active: true })] },
        ...(f.Series ? { Series: role(f.Series) } : {}),
        Y: role(values),
      },
      sortDefinition: sortFor(p, category, values[0]),
    },
    objects,
    visualContainerObjects: { padding: padding(t.tile.padding), ...chrome(p) },
    drillFilterOtherVisuals: true,
  };
};

const gridHeaders = one({ autoSizeColumnWidth: bool(true), columnAdjustment: str("growToFit") });
function tableEx(p, f, { t }) {
  return {
    visualType: "tableEx",
    query: { queryState: { Values: role(f.all) } },
    objects: { columnHeaders: gridHeaders },
    visualContainerObjects: { stylePreset: one({ name: str("None") }), padding: padding(t.tile.padding), ...chrome(p) },
    drillFilterOtherVisuals: true,
  };
}
function pivotTable(p, f, { t }) {
  return {
    visualType: "pivotTable",
    query: {
      queryState: { Rows: role(f.Rows), ...(f.Columns ? { Columns: role(f.Columns) } : {}), Values: role(f.Values) },
      sortDefinition: sortFor(p, f.Rows[0], f.Values[0]),
    },
    objects: { columnHeaders: gridHeaders },
    visualContainerObjects: { stylePreset: one({ name: str("None") }), padding: padding(t.tile.padding), ...chrome(p) },
    drillFilterOtherVisuals: true,
  };
}

/** Visual kinds build-pages can write. Everything else is authored with the powerbi-report-cli skill. */
export const factory = {
  textbox, slicer, cardVisual, tableEx, pivotTable,
  ...Object.fromEntries(["lineChart", "barChart", "columnChart", "clusteredBarChart", "clusteredColumnChart"].map((v) => [v, cartesian(v)])),
};
/** Roles a kind needs in field_bindings when bindings are a role map. */
export const requiredRoles = {
  lineChart: ["Category", "Y"], barChart: ["Category", "Y"], columnChart: ["Category", "Y"],
  clusteredBarChart: ["Category", "Y"], clusteredColumnChart: ["Category", "Y"], pivotTable: ["Rows", "Values"],
};
