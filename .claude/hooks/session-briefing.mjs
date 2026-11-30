// SessionStart hook: give Claude a short "where we left off" briefing (branch, uncommitted files, open
// tickets from docs/features), so a fresh session or a /clear doesn't need re-explaining.
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MAX_FILES = 10;
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();

function git(args) {
  try {
    return execSync(`git ${args}`, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

// Spec format from the plan-feature skill: "### T3 — Name" followed by "- **Status:** todo".
function openTickets(specText) {
  const tickets = [...specText.matchAll(/^### (T\d+) — (.+)\n- \*\*Status:\*\* ([\w-]+)/gm)].map(
    ([, id, name, status]) => ({ id, name: name.trim(), status }),
  );
  const inProgress = tickets.filter((ticket) => ticket.status === "in-progress");
  const nextTodo = tickets.find((ticket) => ticket.status === "todo");
  return [...inProgress, ...(nextTodo ? [nextTodo] : [])];
}

const lines = [];
const branch = git("rev-parse --abbrev-ref HEAD");

if (branch) {
  const changed = git("status --short").split("\n").filter(Boolean);
  lines.push(`Branch: ${branch} · last commit: ${git("log -1 --format=%s") || "none"}`);
  if (changed.length > 0) {
    const shown = changed.slice(0, MAX_FILES).map((line) => line.trim()).join(", ");
    const more = changed.length > MAX_FILES ? ` (+${changed.length - MAX_FILES} more)` : "";
    lines.push(`Uncommitted (${changed.length}): ${shown}${more}`);
  }
}

const featuresDir = join(root, "docs", "features");
if (existsSync(featuresDir)) {
  for (const file of readdirSync(featuresDir).filter((name) => name.endsWith(".md"))) {
    const tickets = openTickets(readFileSync(join(featuresDir, file), "utf8"));
    if (tickets.length > 0) {
      const summary = tickets.map(({ id, name, status }) => `${id} ${name} [${status}]`).join("; ");
      lines.push(`Spec docs/features/${file}: ${summary}`);
    }
  }
}

if (lines.length > 0) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "SessionStart",
        additionalContext: `Session briefing (where we left off):\n${lines.join("\n")}`,
      },
    }),
  );
}
