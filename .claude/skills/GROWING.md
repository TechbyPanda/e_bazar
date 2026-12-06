# Growing the skills

These skills improve from real work. Copy this file along with the skill folders, and add this line to the
`CLAUDE.md` of any project (or `~/.claude/CLAUDE.md` for all projects):

> Skills grow from real work: follow `.claude/skills/GROWING.md` (or `~/.claude/skills/GROWING.md`).

## When to propose a rule
- The user corrects a mistake that could happen again.
- The same problem shows up twice.
- A bug's root cause is a pattern (from `debug`).
- A ticket needed a spec change that a rule would have prevented (from `plan-feature`).
- The user says "always" or "never".

## How
- One line, the skill it belongs to, and why (one clause).
- Add it to that skill's `## Lessons` section, dated (`- YYYY-MM-DD: <rule> (why: <reason>)`), **only after
  the user approves**.

## Keep it tidy
- Update an existing rule instead of adding a near-duplicate.
- When a Lessons section passes ~10 entries, propose folding them into the skill's body and removing them
  from Lessons.
- Never delete or weaken a rule without approval.
- Project-specific facts (this repo's paths, commands) belong in that project's `CLAUDE.md`, not in a skill.

See also `DOCUMENTING.md`: what to document and where, as you build.

## Skills in this set
| Skill | Use for |
|---|---|
| `plan-feature` | Turning a request into a spec and tickets; building ticket by ticket |
| `node-ts` | Backend code (+ `production.md`, `testing.md`) |
| `react-ts` | Frontend code (+ `ui.md`, `themes.md`, `testing.md`) |
| `debug` | Any bug, error or failing test |
| `new-project` | Setting up a new repo |
| `tutor` | Learning by exercises at five levels |
