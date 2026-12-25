// Usage: npm run mock -- <slug>   Draws the spec's pages as wireframes, so layout can be approved before the build.
import path from "node:path";
import { locate, readSpec, writeText, die, rel } from "./lib/repo.mjs";
import { tokens } from "./lib/theme.mjs";
import { pageSvg, htmlPage, esc } from "./lib/mock.mjs";

const loc = locate(process.argv[2]);
const { brief, briefError } = readSpec(loc.spec);
if (!brief) die(`No readable Design Brief. ${briefError ?? ""}`);
const t = tokens();
const out = path.join(loc.dir, "_brief", "mock.html");
writeText(out, htmlPage(`${loc.slug}: layout mock`, "Wireframe from the report spec. All shapes are placeholders and show no data.",
  brief.pages.map((p) => `<h2>${esc(p.name)}</h2>${pageSvg(p, t)}`).join("\n"), t));
console.log(`MOCK   ${rel(out)}  (open it in a browser)`);
