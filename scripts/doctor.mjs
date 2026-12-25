// Usage: npm run doctor   Checks whether this machine can run the full workflow.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT, reportCli, readJson } from "./lib/repo.mjs";

let blocked = false;
const line = (ok, name, detail, required = true) => {
  if (!ok && required) blocked = true;
  console.log(`${ok ? "OK    " : required ? "MISSING" : "NOTE  "} ${name.padEnd(24)} ${detail}`);
};
const has = (cmd, args = ["--version"]) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", shell: process.platform === "win32" });
  return r.status === 0 ? r.stdout.trim().split("\n")[0] : null;
};
line(Number(process.versions.node.split(".")[0]) >= 20, "Node.js 20+", process.version);
const git = has("git");
line(Boolean(git), "Git", git ?? "Install from git-scm.com");
line(fs.existsSync(path.join(ROOT, ".git")), "Git repository", fs.existsSync(path.join(ROOT, ".git")) ? "initialized" : "Run: git init", false);
const copilot = has("copilot");
line(Boolean(copilot), "Copilot CLI", copilot ?? "Not on PATH. Fine if you use Copilot in VS Code", false);
for (const s of readJson(path.join(ROOT, "upstream.lock.json")).sources) {
  const ok = s.paths.every((p) => fs.existsSync(path.join(ROOT, p.to)));
  line(ok, `Skills: ${s.name.split("/")[0]}`, ok ? `pinned ${s.commit.slice(0, 10)} (${s.date})` : "Run: npm run upstream");
}
line(Boolean(reportCli(["--version"]).raw.trim()), "Report CLI", reportCli(["--version"]).raw.trim());
const hosts = reportCli(["preview", "--list-hosts"]).json?.data?.hosts ?? [];
const desktop = hosts.find((h) => h.host === "desktop");
line(Boolean(desktop?.available), "Power BI Desktop Bridge", desktop?.available ? "available" : desktop?.availability?.reason ?? "Open Power BI Desktop once and check the bridge option, see docs/windows-setup.md");
line(process.platform !== "darwin", "Modeling MCP server", process.platform === "darwin" ? "The local server does not support macOS" : "runs through npx; accept its EULA on first use");
console.log(blocked ? "\nThis machine can write specs and run static checks. Building and rendering needs the MISSING items." : "\nReady for the full workflow.");
