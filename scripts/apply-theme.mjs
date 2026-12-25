// Usage: npm run theme -- <slug|--all>   Push the current design system into reports.
import { locate, reportSlugs } from "./lib/repo.mjs";
import { applyTheme } from "./lib/theme.mjs";

const arg = process.argv[2];
for (const slug of arg === "--all" ? reportSlugs() : [arg]) {
  const loc = locate(slug);
  if (loc.report) console.log(`THEME  ${slug}: ${applyTheme(loc.report)}`);
}
