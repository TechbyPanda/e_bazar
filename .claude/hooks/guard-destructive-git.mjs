// PreToolUse hook: commands that throw away work or rewrite shared history need the user's explicit OK.
// Returns "ask" (not "deny"), so the user can still approve when it's really intended.
import { readFileSync } from "node:fs";

const RULES = [
  [/\bgit\s+reset\b[^;&|]*--hard\b/, "git reset --hard discards all uncommitted changes"],
  [/\bgit\s+checkout\s+(--\s|\.(\s|$))/, "git checkout -- <path> / git checkout . discards uncommitted changes"],
  [/\bgit\s+restore\b(?![^;&|]*--staged)/, "git restore (without --staged) discards uncommitted changes"],
  [/\bgit\s+clean\s+-[a-zA-Z]*f/, "git clean -f deletes untracked files permanently"],
  [/\bgit\s+push\b[^;&|]*\s(--force\b|--force-with-lease\b|-f\b)/, "force push rewrites history others may have pulled"],
  [/\bgit\s+branch\s+-D\b/, "git branch -D deletes a branch even if it isn't merged"],
  [/\bgit\s+stash\s+(drop|clear)\b/, "git stash drop/clear deletes stashed work"],
  [/\brm\s+-[a-zA-Z]*[rR][a-zA-Z]*\s+(\.\/?|\.\.\/?|\/|~\/?|\*)(?=\s|$)/, "rm -r on ., .., /, ~ or * deletes far more than intended"],
];

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const command = String(input.tool_input?.command ?? "");
const reasons = RULES.filter(([pattern]) => pattern.test(command)).map(([, reason]) => reason);

if (reasons.length > 0) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "ask",
        permissionDecisionReason: `Destructive command: ${reasons.join("; ")}. Approve only if you mean it.`,
      },
    }),
  );
}
