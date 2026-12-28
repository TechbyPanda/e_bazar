# Building UI: HTML, CSS and UX (read when building or restyling a screen or component)

A good screen is obvious to use, consistent with the rest of the app, and works for everyone (keyboard,
screen reader, phone). It is not decorated. If the feature has a spec, build exactly its Screens block; if
there is no spec and the screen is new, ask before designing it (purpose, data, actions, states).

## 0. Think like the user before coding
Working code is half the job; the other half is a screen that feels obvious. Answer these first, in a line each:
- **Who opens this screen, what did they come to do, and how often?** That task gets the best place on the screen.
  Everything else moves out of its way or goes.
- **Where would they look for it?** Follow what they know from other sites. If two placements are reasonable and the
  user would notice the difference, ask.
- **Does each item earn its place?** Don't add a link to the header because it's easy. The header holds what most
  visitors use on most visits: logo, browse or search, cart, account. About four items, one row on a phone.
- **Account things go behind a profile icon** (dropdown: who is signed in, profile, orders, sign out). **Staff tools
  stay out of the shop's header:** reach them from the profile page.
- **What if there are 10,000 of them, or it takes 30 seconds?** For an export, import, upload or bulk change: say how
  much it covers before starting, let people narrow it, react at once, show progress, keep the page usable, allow
  cancel, and end with a clear result or an error with a retry.
- **What can I remove?** Look at the finished screen on a phone and a desktop, and take away what nobody would miss.

## 1. Consistency first
- Reuse `components/ui` (Button, FormField, FeedbackMessage, …) and copy the layout of the closest existing
  screen. A new shared component needs a second real use and the user's OK.
- The app's look is recorded in `docs/frontend/design.md` (theme + overrides). None yet, or the user wants a new
  look? Agree one with the user from [themes.md](themes.md) before styling anything.
- Use design tokens (CSS variables in `globals.css`) for colour, spacing, radius, font size and shadow.
  No new hex values or one-off pixel sizes in component CSS. If a token is missing, add it once to
  `globals.css`, not inline. If the repo has no tokens yet, say so and match existing values exactly.
- One visual language: same button for the same kind of action, same spacing between the same kinds of
  elements, same wording for the same thing.

## 2. Semantic HTML
- Use the element that already means the thing: `<button>` for actions, `<a>`/`Link` for navigation,
  `<form>` with a submit button for forms, `<table>` for tabular data, lists for lists.
- One `<h1>` per page; headings follow the page outline, not font size.
- Landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`.
- Every input has a visible `<label>` (via `FormField`); placeholder is a hint, never the label.
- Images have `alt` (empty `alt=""` when purely decorative).

## 3. Accessibility
- Everything works with the keyboard alone, in a logical tab order; nothing traps focus except an open
  modal, which returns focus when closed.
- Focus is always visible (`:focus-visible` style); never `outline: none` without a replacement.
- Colour contrast at least 4.5:1 for text; never use colour alone to carry meaning (add text or an icon).
- Errors are linked to their field (`aria-describedby`, `aria-invalid`, as `FormField` does).
- Prefer native elements over ARIA; add ARIA only when no native element fits.
- Click targets at least ~40px high.

## 4. CSS
- CSS Modules, one file per component, class names describing the role (`.header`, `.title`), not the look
  (`.blueText`).
- Layout with flexbox/grid and `gap`; no margins pushing siblings around; no fixed heights on content.
- Mobile-first: base styles for small screens, `min-width` media queries to add space. Must work down to 360px
  wide without horizontal scrolling.
- Units: `rem` for font sizes, the spacing tokens for space; avoid `!important`, deep selectors and z-index
  wars.
- Motion is short (≤200ms), purposeful, and turned off under `prefers-reduced-motion`.

## 5. UX rules
- **One primary action per screen**, visually strongest; the rest secondary.
- **Every data view handles all states:** loading (skeleton or message), empty (explain + call to action),
  error (what happened + retry), success (confirm what changed).
- **Forms:** validate on submit, show errors inline next to the field and keep what the user typed; disable
  submit and show progress while sending ("Saving…"); focus the first invalid field.
- **Destructive actions** ask for confirmation naming the thing ("Delete 'Fix login bug'?"), or offer undo.
- **Feedback within 100ms** for every click: pressed state, spinner, or optimistic update.
- **Words:** short, specific labels with verbs ("Save task", not "Submit"); errors say how to fix it; no
  jargon or error codes shown to users. All text lives in constants.
- **Long content:** truncate with a tooltip or a detail view; never let one long value break the layout.

## 6. Small things users expect
Part of building the screen, not a later ticket. For every screen and menu, ask **who is looking** (guest,
signed-in user, admin) and **what they just did**:
- **Show only what this person can use.** A guest sees `Sign in`, not `Cart` or a profile icon; only an admin's
  profile page shows the way to the dashboard. Hiding a link is not security: the page and the API still check.
- **A signed-in user can check which account they are in** (name and email in the profile dropdown, by `Sign out`),
  and never sees the sign-in or sign-up page.
- **Signing in returns them to where they were;** signing out leaves nothing of theirs on screen.
- **Every new page can be reached** from a menu or a related page, and has a way back.
- **What they just did shows everywhere at once** (adding to the cart updates the count in the header).
- **An action that can't work now is disabled and says why** (`Out of stock`), or isn't shown.
- **Words fit the number:** "1 item", "2 items"; dates and prices are formatted for the user.

Do it now if it only touches the screens you're building and needs no new dependency, data or product decision.
If it needs more, add it to `docs/later.md` and tell the user.

## 7. Check before calling it done
- Open the screen as each kind of visitor (guest, signed-in user, admin): each sees only what they can use.
- Matches the spec's wireframe and states (or the closest existing screen).
- Tab through the whole screen with the keyboard; every action reachable, focus always visible.
- Resize to 360px wide; nothing overflows.
- Try: empty data, a very long title, a slow network (DevTools throttling), a server error.
- Is it clean? Nothing crowded, one clear main action, every item in the place section 0 gives it.
- Look at it in the browser. Code that compiles is not a finished screen; take a screenshot if the user
  wants one.
