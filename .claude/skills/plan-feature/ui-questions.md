# UI questions (read when a feature adds or redesigns a screen)

A screen built on guesses gets rebuilt. Settle these before any code. Ask only what the request, the
existing app and the codebase don't already answer, each question with a recommended default. Everything
you decide yourself goes under **Decisions**.

## Question bank (pick what's unclear; keep the total small)

**Purpose**
- Who uses this screen (role, how often, how expert), and what is the ONE main thing they come to do?
- What does success look like for them on this screen?

**Content**
- What data is shown, in priority order? What can be secondary, collapsed or on a detail page?
- How much data: a handful, hundreds, or thousands of items? (Decides paging, search, filters, sorting.)
- Which values need formatting (dates, money, status badges), and in what form?

**Actions**
- What can the user do here? Which action is primary (one), which are secondary?
- Which actions are destructive or irreversible? Confirm, or allow undo?
- Bulk actions needed (select many → act)?

**States**
- Loading, empty (first use vs no search results), error, success feedback, no permission: anything
  special beyond the app's standard components?

**Look and feel** (only if the project has no `docs/frontend/design.md` yet, or the user wants a new look)
- Read `.claude/skills/react-ts/themes.md`. Offer 2–3 named themes that fit the product, one line each,
  plus "describe your own" (or a reference site/screenshot).
- Brand colour, light/dark mode and density, if the theme doesn't settle them.
- Component variants for the components this feature uses (tabs, buttons, tables, inputs, toggles,
  navigation, overlays), only where the theme's default might not be what the user wants. Show the
  options by name ("underline tabs or floating pill tabs?").
- A screen-heavy request from scratch ("build an admin dashboard") always gets this round before any
  code. If questions exceed one round, ask in two rounds: look and feel first, then screens.

**Context**
- Devices: desktop only, or must it work well on a phone?
- Is there a design (Figma, screenshot) or an existing screen to match? If not, match the closest existing
  screen in the app.
- Who sees what: does the screen change by role or ownership?

**Defaults when the user says "your call"**
Keep the app's current theme (or "Clean Material" in a new project); match the closest existing screen; one primary action; paging at 20 items when lists can grow; confirmation
for deletes; standard loading/empty/error components; responsive down to 360px wide.

## Screens section in the spec (one block per screen)

````md
### Screen: <Name> (`/route`)
- **Purpose:** <who, and the one main task>
- **Primary action:** <one> · **Secondary:** <list>
- **Data (priority order):** <field — format>, ...
- **States:** loading <…> · empty <…> · error <…> · success <…>
- **Responsive:** <what changes on small screens>
- **Wireframe:**
  ```
  ┌ Title ───────────────────────────── [Primary action] ┐
  │ [Search…]   Filter: [All ▾]                          │
  │ Row: main text            badge       date      ⋯    │
  │                    ‹ 1 2 3 ›                         │
  └──────────────────────────────────────────────────────┘
  Empty: "<message>" + [<call to action>]
  ```
````

The wireframe is rough on purpose: it fixes structure, priority and states, not colours or pixels. The user
corrects it in seconds; the same correction after the code exists costs a rebuild.
