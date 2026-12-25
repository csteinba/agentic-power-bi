// Shared helpers: paths, JSON I/O, report lookup, TMDL reading, spec reading.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import YAML from "yaml";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");
export const readText = (p) => fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
export const readJson = (p) => JSON.parse(readText(p));
export function writeText(p, text) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text, "utf8");
}
export const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + "\n");
export function die(message) {
  console.error(`ERROR  ${message}`);
  process.exit(1);
}
export function walk(dir, test = () => true) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full, test) : test(full) ? [full] : [];
  });
}

export function reportSlugs() {
  const dir = path.join(ROOT, "reports");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
}

/** Resolve reports/<slug> into its PBIP parts. */
export function locate(slug) {
  if (!slug) die(`Name a report. Available: ${reportSlugs().join(", ") || "none"}`);
  const dir = path.join(ROOT, "reports", slug);
  if (!fs.existsSync(dir)) die(`reports/${slug} does not exist. Available: ${reportSlugs().join(", ") || "none"}`);
  const find = (suffix) => {
    const hit = fs.readdirSync(dir).find((n) => n.endsWith(suffix));
    return hit ? path.join(dir, hit) : null;
  };
  return {
    slug, dir,
    spec: path.join(dir, "_brief", "report-spec.md"),
    tests: path.join(dir, "_brief", "model-tests.json"),
    pbip: find(".pbip"), report: find(".Report"), model: find(".SemanticModel"),
  };
}

/** Run the pinned Power BI report CLI. Returns { code, json, raw }. */
export function reportCli(args) {
  const cli = path.join(ROOT, "node_modules", "@microsoft", "powerbi-report-authoring-cli", "dist", "cli.js");
  if (!fs.existsSync(cli)) die("Report CLI is missing. Run: npm install");
  const run = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
  const raw = `${run.stdout ?? ""}${run.stderr ?? ""}`;
  let json = null;
  try { json = JSON.parse(run.stdout); } catch { /* not a JSON response */ }
  return { code: run.status, json, raw };
}

const unquote = (name) => (name.startsWith("'") ? name.slice(1, -1).replace(/''/g, "'") : name);
const NAME = "('(?:[^']|'')+'|[^\\s=:]+)";

/** Read the parts of a TMDL model the framework needs. Not a full TMDL parser. */
export function readModel(modelDir) {
  const tables = {};
  for (const file of walk(path.join(modelDir, "definition", "tables"), (f) => f.endsWith(".tmdl"))) {
    let table = null, object = null, notes = [];
    for (const line of readText(file).split("\n")) {
      if (!line.trim()) continue;
      const indent = line.match(/^\t*/)[0].length;
      const text = line.trim();
      if (text.startsWith("///")) { notes.push(text.slice(3).trim()); continue; }
      let m;
      if (indent === 0 && (m = text.match(new RegExp(`^table ${NAME}`)))) {
        table = { name: unquote(m[1]), file, description: notes.join(" "), hidden: false, columns: {}, measures: {} };
        tables[table.name] = table;
        object = table;
      } else if (table && indent === 1 && (m = text.match(new RegExp(`^(measure|column) ${NAME}\\s*(?:=\\s*(.*))?$`)))) {
        object = { name: unquote(m[2]), kind: m[1], description: notes.join(" "), expression: m[3] ?? "", hidden: false };
        (m[1] === "measure" ? table.measures : table.columns)[object.name] = object;
      } else if (indent === 1) {
        if (text === "isHidden" && object === table) table.hidden = true;
        else if (/^(partition|hierarchy|annotation|lineageTag|dataCategory)/.test(text)) object = null;
      } else if (object && object !== table && indent >= 2) {
        if (text === "isHidden") object.hidden = true;
        else if ((m = text.match(/^(formatString|displayFolder|dataType|summarizeBy|sortByColumn|sourceColumn):\s*(.*)$/)) && indent === 2) object[m[1]] = m[2];
        else if (indent > 2 && object.kind === "measure") object.expression += `\n${text}`;
      }
      notes = [];
    }
  }
  const relFile = path.join(modelDir, "definition", "relationships.tmdl");
  return { tables, relationships: fs.existsSync(relFile) ? readText(relFile) : "" };
}

/** Parse "Table[Field]" and look it up in the model. */
export function resolveField(model, ref) {
  const m = String(ref).trim().match(/^'?(.+?)'?\[(.+)\]$/);
  if (!m) return { error: `"${ref}" is not in Table[Field] form` };
  const [, tableName, field] = m;
  const table = model.tables[tableName];
  if (!table) return { error: `Table "${tableName}" is not in the model (${ref})` };
  if (table.measures[field]) return { table: tableName, field, kind: "Measure", meta: table.measures[field] };
  if (table.columns[field]) return { table: tableName, field, kind: "Column", meta: table.columns[field] };
  return { error: `"${field}" is not in table "${tableName}" (${ref})` };
}

/** Every Table[Field] reference in a placement, regardless of shape. */
export function bindingsOf(placement) {
  const b = placement.field_bindings;
  if (!b) return [];
  if (typeof b === "string") return [b];
  if (Array.isArray(b)) return b;
  return Object.values(b).flat();
}

/** Read a report spec: front matter, Markdown body and the Design Brief YAML. */
export function readSpec(file) {
  if (!fs.existsSync(file)) die(`${rel(file)} does not exist. Run /to-report-spec first.`);
  const text = readText(file);
  const front = text.match(/^---\n([\s\S]*?)\n---\n/);
  const block = [...text.matchAll(/```ya?ml\n([\s\S]*?)```/g)].map((m) => m[1]).find((t) => /^Design Brief:/m.test(t));
  let brief = null, briefError = null;
  try { if (block) brief = YAML.parse(block)["Design Brief"]; } catch (e) { briefError = e.message; }
  return { text, meta: front ? YAML.parse(front[1]) ?? {} : {}, brief, briefError, body: front ? text.slice(front[0].length) : text };
}
