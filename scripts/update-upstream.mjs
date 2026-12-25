// Usage: npm run upstream              Restore vendored skills at the pinned commits.
//        npm run upstream -- --latest  Move the pins to the newest commit, then restore.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, readJson, writeJson } from "./lib/repo.mjs";

const lockFile = path.join(ROOT, "upstream.lock.json");
const lock = readJson(lockFile);
const latest = process.argv.includes("--latest");
const git = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();

for (const source of lock.sources) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "upstream-"));
  git(["clone", "--quiet", "--filter=blob:none", "--no-checkout", source.repo, tmp]);
  const commit = latest ? git(["rev-parse", "HEAD"], tmp) : source.commit;
  git(["checkout", "--quiet", commit], tmp);
  for (const { from, to } of source.paths) {
    const target = path.join(ROOT, to);
    if (fs.existsSync(target)) fs.rmSync(target, { recursive: true });
    fs.cpSync(path.join(tmp, from), target, { recursive: true });
  }
  console.log(`${commit === source.commit ? "PINNED " : "UPDATED"} ${source.name} ${commit.slice(0, 10)}${commit === source.commit ? "" : ` (was ${source.commit.slice(0, 10)})`}`);
  source.commit = commit;
  source.date = git(["log", "-1", "--format=%cs", commit], tmp);
  fs.rmSync(tmp, { recursive: true, force: true });
}
writeJson(lockFile, lock);
if (latest) console.log("NEXT    Read the diff, run npm run check on the example, then commit skills and lock file together.");
