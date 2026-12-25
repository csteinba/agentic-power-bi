// Usage: npm run new -- <slug> ["Display Name"]
// Creates reports/<slug> with an idea file, a base model and an empty themed report.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { ROOT, readJson, readText, writeJson, writeText, reportCli, die, walk } from "./lib/repo.mjs";
import { applyTheme, tokens } from "./lib/theme.mjs";

const [slug, display] = process.argv.slice(2);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) die('Give a kebab-case name, for example: npm run new -- sales-performance "Sales Performance"');
const dir = path.join(ROOT, "reports", slug);
if (fs.existsSync(path.join(dir)) && walk(dir, (f) => f.endsWith(".pbip")).length) die(`reports/${slug} already has a PBIP project.`);
const title = display ?? slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const name = title.replace(/[^A-Za-z0-9]/g, "");

const scaffold = reportCli(["scaffold", dir, "--name", name, "--model-path", `../${name}.SemanticModel`, "--offline", "--force"]);
if (scaffold.code !== 0) die(scaffold.raw);

const modelDir = path.join(dir, `${name}.SemanticModel`);
fs.cpSync(path.join(ROOT, "templates", "model"), modelDir, { recursive: true });
writeJson(path.join(modelDir, ".platform"), {
  $schema: "https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json",
  metadata: { type: "SemanticModel", displayName: name },
  config: { version: "2.0", logicalId: crypto.randomUUID() },
});
const db = path.join(modelDir, "definition", "database.tmdl");
writeText(db, readText(db).replace("__NAME__", name));

const reportDir = path.join(dir, `${name}.Report`);
const { width, height } = tokens().canvas;
for (const file of walk(path.join(reportDir, "definition", "pages"), (f) => f.endsWith("page.json"))) writeJson(file, { ...readJson(file), width, height });
applyTheme(reportDir);

const idea = path.join(dir, "_brief", "idea.md");
if (!fs.existsSync(idea)) writeText(idea, readText(path.join(ROOT, "templates", "idea.md")).replaceAll("{{TITLE}}", title).replaceAll("{{SLUG}}", slug));
console.log(`READY  reports/${slug}  (${name}.pbip)\nNEXT   /grill-report ${slug}`);
