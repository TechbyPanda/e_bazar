# Design

**Theme:** Clean Material, light only for now (tokens are grouped so a dark set can be added later).
**Brand primary:** `#1a73e8`. **Font:** Roboto (Latin, weights 400–700), self-hosted.

Tokens are CSS variables in `apps/web/app/globals.css`. Components use tokens only: no raw colours, sizes
or shadows. Add a token when a component needs one, by role (`--color-muted`), never by value.

## Tokens

| Group   | Tokens                                                                                                                                                                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Colour  | `--color-bg` `--color-surface` `--color-text` `--color-muted` `--color-primary` `--color-on-primary` `--color-primary-tint` `--color-border` `--color-focus`; status badges `--color-badge-bg` `--color-badge-text`; loading placeholders `--color-skeleton` |
| Spacing | `--space-1` 4px · `--space-2` 8px · `--space-3` 12px · `--space-4` 16px · `--space-6` 24px · `--space-8` 32px · `--space-12` 48px                                                                                                                            |
| Type    | `--font-family`; sizes `--font-size-sm` … `--font-size-2xl`; weights `--font-weight-regular` / `-medium` / `-bold`                                                                                                                                           |
| Shape   | `--radius` 8px · `--radius-pill` 999px · `--shadow`                                                                                                                                                                                                          |

## Component variants

No shared components yet: the navbar, banner and product cards style themselves with tokens. Shared
variants (e.g. Button primary / secondary) are recorded here when the first shared component arrives.

- **ProductCard** (`features/products`): surface card with `--shadow` and `--radius`; square image; name
  clamped to 2 lines; bold price (`₹1,299.00`). Out of stock: image at 50% opacity and a pill badge
  (`--color-badge-bg` / `--color-badge-text`) top left with the text `Out of stock`.
- **Product grid:** 2 columns (down to 360px), 3 from 40rem, 4 from 64rem; gap `--space-4`, then
  `--space-6`. Empty: one line of `--color-muted` text.
- **Loading placeholders** (`ProductGridSkeleton`): 8 cards in the same grid, shaped like ProductCard
  (square block, two bars) in `--color-skeleton`, with a slow opacity pulse (off under reduced motion).
  Hidden from screen readers, which hear `Loading products…` instead.
