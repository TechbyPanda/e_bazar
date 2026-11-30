// Stop hook: when Claude finishes, type-check, lint and test every app with changed code files.
// Failures block the stop and are sent back to Claude to fix; passing runs are cached so an
// unchanged app is not re-checked on every turn.
import { createHash } from "node:crypto";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execSync, spawnSync } from "node:child_process";

const APPS = ["apps/web", "apps/backend"];
const CODE_FILE = /\.(tsx?|jsx?|mjs|cjs)$/;
const SCRIPTS = ["check-types", "lint", "test"];
const MAX_OUTPUT_LINES = 40;

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const root = execSync("git rev-parse --show-toplevel", { encoding: "utf8" }).trim();
const cacheFile = join(tmpdir(), `claude-check-${createHash("sha1").update(root).digest("hex")}.json`);

function readCache() {
  try {
    return JSON.parse(readFileSync(cacheFile, "utf8"));
  } catch {
    return {};
  }
}

function changedFiles() {
  const status = execSync("git status --porcelain -uall", { cwd: root, encoding: "utf8" });
  return status
    .split("\n")
    .filter(Boolean)
    .map((line) => line.slice(3).split(" -> ").pop().replace(/^"|"$/g, ""));
}

// Path + size + mtime is enough to tell "same edits as the last passing run".
function fingerprint(files) {
  const hash = createHash("sha1");
  for (const file of [...files].sort()) {
    try {
      const { size, mtimeMs } = statSync(join(root, file));
      hash.update(`${file}:${size}:${mtimeMs};`);
    } catch {
      hash.update(`${file}:deleted;`);
    }
  }
  return hash.digest("hex");
}

function lastLines(text) {
  return text.trim().split("\n").slice(-MAX_OUTPUT_LINES).join("\n");
}

function runScript(app, script) {
  const result = spawnSync(`npm run ${script} -w ${app} --if-present --silent`, {
    cwd: root,
    encoding: "utf8",
    shell: true,
    // Plain text output: colour codes would only cost tokens in the report.
    env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" },
  });
  return result.status === 0 ? null : `${app} → npm run ${script}\n${lastLines(result.stdout + result.stderr)}`;
}

const files = changedFiles().filter((file) => CODE_FILE.test(file));
const cache = readCache();
const failures = [];

for (const app of APPS) {
  const appFiles = files.filter((file) => file.startsWith(`${app}/`));
  if (appFiles.length === 0) continue;

  const print = fingerprint(appFiles);
  if (cache[app] === print) continue;

  const appFailures = SCRIPTS.map((script) => runScript(app, script)).filter(Boolean);
  if (appFailures.length === 0) cache[app] = print;
  failures.push(...appFailures);
}

writeFileSync(cacheFile, JSON.stringify(cache));

if (failures.length > 0) {
  const report = failures.join("\n\n");
  // Already blocked once this turn: report to the user instead of looping forever.
  const output = input.stop_hook_active
    ? { systemMessage: `check-types / lint still failing:\n${report}` }
    : { decision: "block", reason: `Fix these before finishing:\n\n${report}` };
  process.stdout.write(JSON.stringify(output));
}
