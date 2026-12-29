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

Shared form pieces are in `components/ui`; the navbar, banner and product cards style themselves with tokens.

- **Form field** (`FieldShell`): label above, 40px control with `--color-border`, muted hint, and `--color-error` text and
  border when invalid.
- **Admin buttons** (`admin.module.css`): one `.primary` (filled) per page, the rest `.secondary` (outlined).
- **Admin tiles:** muted label over a bold number on `--color-surface`; two per row on a phone, four on a wide screen.
- **Admin tables:** a table from 64rem; below that, one card per row with the column names in the cells.

- **Toast:** white text on `--color-badge-bg`; full width at the bottom on a phone, 22rem at the top right from 40rem.
- **Header:** one row, also at 360px: logo, `Products`, `Cart` (badge only when it isn't empty), then `Sign in` or the
  profile icon. Nothing for staff goes here.
- **Avatar:** the first letter of the name on `--color-primary`; 32px in the header, 64px on the profile page.
- **Account menu:** 16rem surface under the profile icon; name and email, links, then `Sign out`, split by borders.
- **ProductCard** (`features/products`): one link per card, on the name, stretched over the whole card
  (`::after`); keyboard focus draws the `--color-focus` ring around the card, hover underlines the name.
  Surface card with `--shadow` and `--radius`; square image; name
  clamped to 2 lines; bold price (`₹1,299.00`). Out of stock: image at 50% opacity and a pill badge
  (`--color-badge-bg` / `--color-badge-text`) top left with the text `Out of stock`.
- **Product grid:** 2 columns (down to 360px), 3 from 40rem, 4 from 64rem; gap `--space-4`, then
  `--space-6`. Empty: one line of `--color-muted` text.
- **Pager** (`features/products`, under the grid, `--space-8` below it): centred row of pill-shaped 44px
  targets that wraps on narrow screens: `‹ Previous`, page numbers, `Next ›`. Links in `--color-text`
  (medium weight), `--color-primary-tint` on hover; the current page is filled `--color-primary` with
  `--color-on-primary` text and isn't a link; `…` in `--color-muted`. Numbers shown: first, last, current ±1.
- **Search form** (`features/products`, above the products grid): label over a bordered `--color-surface` input that
  fills the row, a bordered `Clear search` button (`--color-primary` text) while there is text, and a filled
  `--color-primary` `Search` button. All 40px high; the buttons wrap under the input on narrow screens.
- **Inline links in text** (e.g. `Go to the first page`): `--color-primary`, underlined (`globals.css` removes
  link styling by default).
- **Loading placeholders** (`ProductGridSkeleton`): 8 cards in the same grid, shaped like ProductCard
  (square block, two bars) in `--color-skeleton`, with a slow opacity pulse (off under reduced motion).
  Hidden from screen readers, which hear `Loading products…` instead.
