# Themes and component patterns (read when choosing or changing the app's look)

Use this when a project has no design system yet, or the user asks for a new look. Once chosen, the theme
is recorded in `docs/frontend/design.md` (theme name + overrides) and turned into CSS variables in the global
stylesheet; later screens reuse it and never ask again.

How to use it with the user:
1. Recommend 2–3 themes that fit the product (use the **Quick picker** at the end of section 1), one line
   each, plus "describe your own" or "mix two" (e.g. Retro Arcade colours with Clean Material layout).
2. Ask about brand colour, light/dark, and density only if the theme doesn't settle them.
3. The theme sets every component default (section 2). Ask only about the components this feature
   actually uses, and only when the user may want a different variant.

All themes must still meet `ui.md`: 4.5:1 text contrast, visible focus, keyboard use, 360px wide.

## 1. Theme catalogue

Tokens: `bg` page · `surface` cards/panels · `text` · `muted` secondary text · `primary` main action ·
`border` · `radius` · `shadow` · `font` · `density`.

### Clean Material (Google-like)
Calm, familiar, trustworthy; good default for productivity apps. *(Closest to this repo's current look.)*
- bg `#f8f9fa` · surface `#ffffff` · text `#202124` · muted `#5f6368` · primary `#1a73e8` · border `#dadce0`
- radius 8px (buttons pill 999px) · shadow `0 1px 3px rgb(60 64 67 / 24%)` · font Roboto/Inter · density comfortable
- Buttons filled pill + outlined secondary · Tabs underline · Inputs outlined · Tables plain with row dividers ·
  Toggle switch · Cards elevated (light shadow)

### Minimal Mono (Notion / Linear-like)
Quiet, content-first, almost no colour; for tools where content is the hero.
- bg `#ffffff` · surface `#fbfbfa` · text `#191919` · muted `#787774` · primary `#2f2f2f` (accent `#2383e2`) · border `#e9e9e7`
- radius 6px · shadow none (borders only) · font Inter · density compact
- Buttons ghost/subtle, one dark filled primary · Tabs underline thin · Inputs borderless until focus ·
  Tables borderless, hover row tint · Toggle switch small · Cards flat with 1px border

### Enterprise Dense (admin dashboards)
Lots of data on screen, efficient for daily power users.
- bg `#f0f2f5` · surface `#ffffff` · text `#1f1f1f` · muted `#8c8c8c` · primary `#1677ff` · border `#d9d9d9`
- radius 4px · shadow `0 1px 2px rgb(0 0 0 / 6%)` · font system UI 14px · density compact (32px rows)
- Buttons rectangular filled + default bordered · Tabs enclosed (card tabs) · Inputs outlined small ·
  Tables bordered, striped, sticky header, row selection, actions menu `⋯` · Toggle switch · Sidebar nav, collapsible

### Soft Rounded (friendly SaaS)
Approachable, playful but professional; consumer apps, onboarding-heavy products.
- bg `#f7f5ff` · surface `#ffffff` · text `#2d2a3e` · muted `#7a7891` · primary `#7c5cff` · border `#ebe8f7`
- radius 16px · shadow `0 8px 24px rgb(124 92 255 / 10%)` · font Nunito/Poppins · density spacious
- Buttons pill, filled + tonal (tinted bg) · Tabs pill segmented (floating active pill) · Inputs filled soft ·
  Tables card rows · Toggle switch large · Cards elevated, generous padding

### Dark Pro (dev tools, analytics)
Dark-first, high focus, data and code friendly.
- bg `#0d1117` · surface `#161b22` · text `#e6edf3` · muted `#8b949e` · primary `#2f81f7` (accent cyan `#39d0d8`) · border `#30363d`
- radius 6px · shadow none (borders + subtle glow on focus) · font Inter + JetBrains Mono for numbers/code · density compact
- Buttons filled + outline · Tabs underline with accent · Inputs outlined dark · Tables borderless, zebra
  very subtle, monospace numbers right-aligned · Toggle switch · Charts on dark surfaces

### Glass (modern marketing / dashboards)
Translucent layers over a colourful gradient; striking, use sparingly.
- bg gradient `#6a11cb → #2575fc` · surface `rgb(255 255 255 / 14%)` + `backdrop-filter: blur(16px)` · text `#ffffff` ·
  muted `rgb(255 255 255 / 70%)` · primary `#ffffff` (text `#2575fc`) · border `rgb(255 255 255 / 25%)`
- radius 20px · shadow `0 8px 32px rgb(0 0 0 / 20%)` · font Inter/Outfit · density comfortable
- Buttons white pill on glass · Tabs floating pill · Inputs translucent filled · Tables on solid surface for
  readability · Toggle switch
- Caveat: check contrast on every surface; provide a solid fallback where `backdrop-filter` isn't supported.

### Neo-Brutalist (bold, indie, creative)
Loud and confident: thick outlines, hard offset shadows, flat bright colours.
- bg `#fffdf5` · surface `#ffffff` · text `#000000` · muted `#3d3d3d` · primary `#ffde59` (also `#ff6b6b`, `#4ecdc4`) · border `#000000` 3px
- radius 0–6px · shadow `4px 4px 0 #000` (hover: shift 2px, shadow 2px) · font Space Grotesk/Archivo Black headings · density comfortable
- Buttons filled colour + black border + hard shadow · Tabs boxed with thick border, active filled ·
  Inputs thick-bordered · Tables bordered grid · Toggle chunky switch · Cards outlined with hard shadow

### Retro Arcade (8-bit pixel game style)
Old-school console nostalgia: pixel type, chunky blocks, saturated palette. Fun products, games, events.
- bg `#1d2b53` · surface `#000000` · text `#fff1e8` · muted `#c2c3c7` · primary `#ff004d` (also `#ffec27` coin yellow,
  `#00e436` green, `#29adff` sky) · border `#fff1e8` 4px
- radius 0 · shadow stepped `4px 4px 0 #000` · font "Press Start 2P" (Google Fonts) for headings/buttons only,
  readable sans for body · density spacious · `image-rendering: pixelated` for icons
- Buttons blocky, pressed state moves 4px down · Tabs boxed "cartridge" tabs · Inputs thick pixel border ·
  Tables bordered grid · Toggle ON/OFF block switch · Motion `steps()` animations, blinking cursor on focus
- Caveat: pixel fonts are hard to read in long text; keep them to headings, buttons and numbers.

### Terminal (hacker / CLI aesthetic)
Monospace everything, green-on-black; internal tools, dev-focused products.
- bg `#0a0a0a` · surface `#111111` · text `#33ff66` · muted `#1f9e44` · primary `#33ff66` (warning `#ffb000`) · border `#1f9e44` 1px
- radius 0 · shadow none (glow `0 0 6px rgb(51 255 102 / 40%)` on focus) · font JetBrains Mono/IBM Plex Mono · density compact
- Buttons bracketed text `[ Save ]` · Tabs text with `>` marker on active · Inputs underline with prompt `$` ·
  Tables ASCII-style borders · Toggle `[x]` / `[ ]`

### Editorial Classic (content, blogs, docs)
Calm reading experience: serif headlines, warm paper, generous whitespace.
- bg `#faf7f2` · surface `#ffffff` · text `#2b2b2b` · muted `#6b6b6b` · primary `#b5452f` · border `#e6e0d6`
- radius 2px · shadow none · font Playfair Display/Merriweather headings + Source Sans body · density spacious
- Buttons text links + one outlined primary · Tabs underline serif · Inputs underlined · Tables minimal rules
  (top/bottom only) · Toggle checkbox-style · Max line length ~70 characters

### Retro LCD Handheld (4-shade green screen)
Early handheld-console feel: everything in four shades of green, pixel type, no gradients. Small fun apps,
game companions, portfolios.
- bg `#9bbc0f` · surface `#8bac0f` · text `#0f380f` · muted `#306230` · primary `#0f380f` · border `#0f380f` 3px
- radius 0 · shadow none · font pixel font (headings) + monospace body · density spacious
- Buttons solid darkest green with light text, pressed = inverted · Tabs boxed · Inputs dark border ·
  Tables bordered grid · Toggle block switch · Optional faint scanline overlay (off under reduced motion)
- Caveat: only four colours, so status (error/success) needs text or icons, never colour alone.

### Classic Desktop 90s (bevelled OS windows)
Grey bevelled 3D controls and title-barred windows; nostalgic, utility-heavy tools, retro portfolios.
- bg `#008080` · surface `#c0c0c0` · text `#000000` · muted `#404040` · primary `#000080` (title bars) · border bevel
  (light `#ffffff` top-left, dark `#808080` bottom-right)
- radius 0 · shadow none (bevels instead) · font system sans 12–13px / "MS Sans Serif"-style · density compact
- Buttons raised bevel, pressed = inset · Tabs raised file-folder tabs · Inputs inset white fields · Tables
  inset list view with column headers · Toggle square checkbox · Panels as windows with a title bar

### Synthwave Neon (retro-futuristic 80s)
Neon on deep purple, glowing edges; music, gaming, events, landing pages.
- bg `#1a1033` · surface `#241547` · text `#f8f0ff` · muted `#b8a9d9` · primary `#ff2fd1` (accents `#00f0ff`, `#ffd319`) · border `#5b3d9c`
- radius 10px · shadow neon glow `0 0 12px rgb(255 47 209 / 50%)` · font Orbitron/Audiowide headings + Inter body · density comfortable
- Buttons outlined neon with glow on hover · Tabs underline with glow · Inputs dark with neon focus ring ·
  Tables dark, accent header · Toggle glowing switch · Optional grid-horizon background on hero areas only
- Caveat: glow and saturated pink on purple tire the eyes; keep body text plain and high-contrast.

### Earthy Organic (natural, calm)
Warm neutrals and plant greens; wellness, food, sustainability, lifestyle.
- bg `#f5f1e8` · surface `#fffdf8` · text `#2f3a2f` · muted `#6f7a68` · primary `#5a7d4f` (accent `#c97b4a` terracotta) · border `#e3dccb`
- radius 12px · shadow `0 2px 10px rgb(47 58 47 / 8%)` · font Fraunces headings + Inter body · density spacious
- Buttons filled rounded + soft outlined · Tabs underline · Inputs filled warm · Tables card rows · Toggle
  switch · Organic shapes/illustrations sparingly

### Fintech Trust (banking, payments, insurance)
Serious, precise, reassuring; numbers first.
- bg `#f4f6fa` · surface `#ffffff` · text `#0b1b33` · muted `#5b6b82` · primary `#0a2a66` (positive `#0e9f6e`, negative `#d92d20`) · border `#dfe4ee`
- radius 8px · shadow `0 1px 2px rgb(11 27 51 / 6%)` · font Inter with tabular numbers · density comfortable
- Buttons filled navy + outlined · Tabs underline · Inputs outlined with clear labels and formats (currency,
  dates) · Tables plain dividers, right-aligned numbers, totals row · Toggle switch · Confirmation steps
  before money moves

### Candy Pop (playful, young audiences)
Bright, bouncy and rounded; kids' apps, games, social and creator tools.
- bg `#fff7fb` · surface `#ffffff` · text `#2a1f3d` · muted `#7b6f8f` · primary `#ff5fa2` (also `#ffb627`, `#4cc9f0`, `#7bd389`) · border `#ffe1ef`
- radius 20px · shadow `0 6px 0 rgb(42 31 61 / 12%)` (chunky drop) · font Fredoka/Baloo headings + Nunito body · density spacious
- Buttons big pill, bouncy press animation · Tabs pill segmented, colourful active · Inputs filled rounded ·
  Tables card rows · Toggle large switch with icon · Celebratory micro-animations on success
- Caveat: check contrast for light pinks/yellows; use the darker shades for text.

### Quick picker: which themes to recommend

| Product | Recommend |
|---|---|
| Productivity / task tools (like this app) | Clean Material · Minimal Mono · Soft Rounded |
| Admin dashboards, back office | Enterprise Dense · Clean Material · Dark Pro |
| Developer tools, analytics, monitoring | Dark Pro · Terminal · Minimal Mono |
| Finance, payments, insurance | Fintech Trust · Enterprise Dense |
| Consumer SaaS, onboarding-heavy | Soft Rounded · Clean Material · Earthy Organic |
| Marketing / landing pages | Glass · Synthwave Neon · Neo-Brutalist |
| Games, fun side projects, events | Retro Arcade · Retro LCD Handheld · Synthwave Neon · Candy Pop |
| Nostalgic / retro portfolio | Classic Desktop 90s · Retro Arcade · Terminal |
| Blogs, docs, long reading | Editorial Classic · Minimal Mono |
| Kids, social, creator tools | Candy Pop · Soft Rounded |
| Wellness, food, lifestyle | Earthy Organic · Soft Rounded |

## 2. Component patterns (ask only about the ones the feature uses)

| Component | Variants | Pick when |
|---|---|---|
| Tabs | **underline** (active underlined) · **pill/segmented** (floating active pill) · **enclosed/boxed** (card tabs) · **vertical** (side list) | underline: page sections; pill: 2–4 view switches; enclosed: dense admin; vertical: settings with many sections |
| Buttons | **filled** · **tonal** (tinted) · **outlined** · **ghost/text** · **icon-only** (needs label/tooltip); shape pill / rounded / square | one filled primary per screen; outlined/ghost for secondary; icon-only only for common actions |
| Tables | **plain dividers** · **striped** · **bordered grid** · **card rows** (mobile-friendly); density compact/comfortable; sticky header; row actions inline vs `⋯` menu; selection checkboxes | striped/bordered for dense numeric data; card rows when it must work on phones |
| Inputs | **outlined** · **filled** · **underlined**; label above (default) vs floating label | label above is clearest; floating saves space |
| Toggles | **switch** (instant effect) · **checkbox** (applies on save) · **segmented** (2–3 options) | switch only when the change applies immediately |
| Navigation | **top bar** · **sidebar** (collapsible) · **bottom bar** (mobile) · breadcrumbs | sidebar for 5+ sections or admin apps |
| Overlays | **modal** (must decide now) · **drawer/side panel** (edit without losing context) · **popover** | drawer for editing a row in a list |
| Feedback | **toast** (non-blocking, auto-hide) · **inline message** (next to the cause) · **banner** (page-wide) | errors about a field are inline; background results are toasts |
| Cards | **elevated** · **outlined** · **flat** | follow the theme |
| Empty states | text only · text + illustration/icon · text + call to action | always include the next action when one exists |
| Loading | **skeleton** (layout known) · **spinner** (short, unknown) · **progress bar** (long, measurable) | skeletons for lists and dashboards |
| Icons | outlined · filled · duotone; one set across the app (e.g. Lucide, Material Symbols) | follow the theme; never mix sets |

## 3. Turning a theme into code
- Create the tokens once as CSS variables (`--color-bg`, `--color-surface`, `--color-text`, `--color-muted`,
  `--color-primary`, `--color-border`, `--radius`, `--shadow`, `--font-body`, `--font-heading`, spacing
  scale `--space-1…6` = 4/8/12/16/24/32px), with a dark set under `[data-theme="dark"]` or
  `prefers-color-scheme` when dark mode is in scope.
- Components read only tokens, so switching theme later means changing one file.
- Record the choice in `docs/frontend/design.md`: theme name, overrides (brand colour, chosen component variants),
  and fonts, so the next feature reuses it without asking.
- Load fonts with the framework's font loader (Next.js `next/font`), never a raw `<link>` per page.

## 4. Adding tokens to an existing app (hardcoded colours everywhere)
Plan it with `plan-feature`; it touches many files, so keep each ticket small and visually identical.
1. **Audit:** list every distinct colour, spacing, radius, shadow and font size in the CSS
   (`grep -rhoE "#[0-9a-fA-F]{3,8}|[0-9]+px" --include=*.css`), with counts.
2. **Map:** group near-duplicates (e.g. `#5f6368` and `#5f6367`) into tokens, choosing names by role
   (`--color-muted`), never by value (`--grey-5`). Agree the map with the user; if a new theme is wanted,
   pick it now from section 1.
3. **Define:** add the tokens to the global stylesheet. No visual change yet.
4. **Replace, one area per ticket:** shared `components/ui` first, then one feature at a time. Each ticket
   must look identical before and after (compare screenshots) and leaves no raw values in the files it touched.
5. **Lock it in:** a lint rule or Stop-hook check that flags new hex values outside the token file, and a
   line in `docs/frontend/design.md`.
