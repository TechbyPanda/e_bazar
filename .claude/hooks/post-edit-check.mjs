// PostToolUse hook: scan only the code Claude just wrote for things the skills forbid, and tell Claude
// right away so it fixes them before moving on. Never blocks; never touches existing code.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const CODE_FILE = /\.(tsx?|jsx?|mjs|cjs)$/;
const STYLE_FILE = /\.(css|scss)$/;
const TEST_FILE = /\.(test|spec)\.[jt]sx?$/;
const MAX_SNIPPET = 100;

const CODE_RULES = [
  [/\bconsole\.(log|debug)\(/, "console.log/debug left in code (use the logger or remove it)"],
  [/:\s*any\b|\bas\s+any\b|<any>/, "`any` type (use a real type, or `unknown` and narrow)"],
  [/@ts-ignore|@ts-nocheck/, "TypeScript check silenced (fix the type instead)"],
  [/eslint-disable/, "lint rule disabled (fix the cause, or explain why in the comment)"],
  [/^\s*debugger;?\s*$/, "debugger statement"],
];
const HEX_COLOR = /#[0-9a-fA-F]{3,8}\b/;

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const toolInput = input.tool_input ?? {};
const filePath = String(toolInput.file_path ?? "");

// Only the newly written text: Edit → new_string, MultiEdit → each new_string, Write → content.
const newText = [toolInput.new_string, toolInput.content, ...(toolInput.edits ?? []).map((edit) => edit.new_string)]
  .filter((text) => typeof text === "string")
  .join("\n");

// Hex colours only count once the project has design tokens (a global stylesheet defining --color-*).
function projectHasTokens(fromFile) {
  let dir = dirname(fromFile);
  for (let depth = 0; depth < 8; depth += 1) {
    for (const candidate of ["app/globals.css", "src/app/globals.css", "styles/globals.css"]) {
      const path = join(dir, candidate);
      if (existsSync(path) && readFileSync(path, "utf8").includes("--color-")) return true;
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return false;
}

function findings() {
  const results = [];
  const lines = newText.split("\n");
  const isTokenFile = /globals\.css$/.test(filePath);

  if (CODE_FILE.test(filePath)) {
    for (const line of lines) {
      for (const [pattern, message] of CODE_RULES) {
        if (pattern.test(line)) results.push(`${message}: \`${line.trim().slice(0, MAX_SNIPPET)}\``);
      }
    }
  }
  if (STYLE_FILE.test(filePath) && !isTokenFile && projectHasTokens(filePath)) {
    for (const line of lines.filter((text) => HEX_COLOR.test(text))) {
      results.push(`hardcoded colour instead of a design token: \`${line.trim().slice(0, MAX_SNIPPET)}\``);
    }
  }
  if (TEST_FILE.test(filePath) && (toolInput.new_string !== undefined || toolInput.edits)) {
    results.push("an existing test was edited: make sure it isn't being changed just to pass, and say why in your summary");
  }
  return results;
}

const issues = filePath ? findings() : [];
if (issues.length > 0) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PostToolUse",
        additionalContext: `Check of your edit to ${filePath}:\n- ${issues.join("\n- ")}`,
      },
    }),
  );
}
