// PreToolUse hook: refuse tool calls that read, edit or search env files (.env, .env.local, ...),
// so secrets never reach the conversation. Templates (.env.example/.sample/.template) stay allowed.
// A guard against accidents, not a security boundary: keep real secrets out of reach as well.
import { readFileSync } from "node:fs";

const ENV_FILE_NAME = /^\.env(\.(?!example$|sample$|template$)[\w.-]+)?$/;
// Same name inside a shell command: preceded by start, space, quote, slash, = or :, and ending the word.
const ENV_FILE_IN_COMMAND =
  /(^|[\s'"\/\\=:])\.env(\.(?!example\b|sample\b|template\b)[\w.-]+)?(?=$|[\s'"\/\\;|&)<>])/;

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const toolInput = input.tool_input ?? {};

const baseName = (path) => String(path).split(/[\\/]/).pop();

function targetsEnvFile() {
  const paths = [toolInput.file_path, toolInput.path, toolInput.glob].filter(Boolean);
  if (paths.some((path) => ENV_FILE_NAME.test(baseName(path)))) return true;
  return typeof toolInput.command === "string" && ENV_FILE_IN_COMMAND.test(toolInput.command);
}

if (targetsEnvFile()) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          "Env files hold secrets and are off-limits. Use the variable names in CLAUDE.md, or ask the user to check the value.",
      },
    }),
  );
}
