# M21 — Invoices, background worker and CSV export

Status: approved
Requested: 2026-12-28 · "invoice download in PDF, sending same invoice in the email, creating worker and Redis, export CSV in the admin page"

## Goal

Shoppers get an invoice as a PDF and by email, without waiting for it at checkout. The admin can take orders out as a CSV.

## Outcomes (what the user checks)

- [ ] `/orders/<id>` has `Download invoice`; the PDF shows the order, items, prices with ₹ and the total.
- [ ] Another customer's invoice answers "not found". The admin can download any invoice.
- [ ] After placing an order, an email with the same PDF appears in the test inbox (`localhost:8025`).
- [ ] With Redis or email stopped, placing an order still works, and the email arrives once they are back.
- [ ] `/admin/orders` has `Export 240 orders (CSV)`, using the current status filter. It shows progress, can be cancelled,
      and says clearly when it finished or failed.
- [ ] The CSV opens in Excel with ₹ and Hindi text intact, and no cell runs as a formula.

## API contract

Files can't travel well over GraphQL, so these two are REST:

- `GET /api/v1/orders/:id/invoice` → `application/pdf`; 401 guest, 404 not yours or unknown.
- `GET /api/v1/admin/orders/export?status=` → `text/csv`, streamed; 401 guest, 403 customer, 400 unknown status.

## Screens

- **Order page:** `Download invoice` under the total. Customer: own orders. Guest: sent to sign in.
- **Admin orders:** the export button beside the filter: `Export N orders (CSV)` → `4,000 of 10,240` with `Cancel` →
  `Downloaded` or an error with `Try again`. Disabled, with the reason, when there are no orders. Admin only.

## Data changes

`orders.invoiceEmail`: `pending` or `sent`. Orders placed before this have none and get no email.

## Out of scope (→ docs/later.md)

- GST tax invoice (GSTIN, tax lines, numbers in sequence). This is a simple invoice that uses the order's id.
- A real email provider, a `Send again` button, emails when an order ships, exporting customers.
- Redis for caching or for limiting sign-in attempts.
- Hindi product names in the PDF (needs a second font).

## Decisions

- **Built after M22 and M23,** so the invoice and the CSV include the store, discounts and gift cards.
- **The worker is its own process** (`apps/api/src/worker.ts`), started by `npm run dev`. A crash there can't stop the shop.
- **BullMQ on Redis:** the job holds only the order's id; five tries with growing waits.
- **No lost emails:** the order is saved as `pending` first. The worker regularly looks for orders still pending and queues
  them again, so an order placed while Redis was down is not forgotten.
- **No double emails:** one job per order, and the worker skips orders already `sent`. A crash in the second between sending
  and saving can still send one twice; email can't rule that out.
- **The download is made on request,** not by the worker: one PDF is quick and shouldn't depend on Redis. Both use the same
  function, so both PDFs match.
- **The browser still never calls the API:** two Next.js route handlers pass the files on with the user's token.
- **The export reads orders one by one** (a database cursor), so 10,000 don't sit in memory.
- **Mailpit** is a test inbox in Docker. `npm run db:up` starts it together with MongoDB and Redis.
- **New packages:** `bullmq`, `ioredis`, `pdfkit`, `nodemailer` (with types). None runs an install script.
- **New settings:** `REDIS_URL`, `SMTP_URL`, `MAIL_FROM`, with safe local defaults.

## Open questions

- None.

## Tickets

### T1 — Download the invoice as a PDF

- **Status:** todo
- **Skill:** node-ts + react-ts
- **Goal:** A shopper downloads an invoice from the order page.
- **Where:** `modules/invoices/*`, `routes/`, web `app/orders/[id]/invoice/route.ts`, `OrderPlaced`
- **Follow:** `modules/products/products.routes.ts`
- **Done when:** outcomes 1–2; tests for the owner, another customer, the admin and a guest

### T2 — Redis, worker and invoice email

- **Status:** todo
- **Skill:** node-ts
- **Goal:** Placing an order sends the invoice in the background.
- **Where:** `docker-compose.yml`, `worker.ts`, `queue/*`, `modules/invoices/*`, `modules/orders/orders.service.ts`
- **Follow:** `src/index.ts` (starting and stopping cleanly), `node-ts/production.md`
- **Done when:** outcomes 3–4; tests for sent once, retry after a failure, and ordering with Redis down

### T3 — Admin exports orders as CSV

- **Status:** todo
- **Skill:** node-ts + react-ts
- **Goal:** The admin downloads the filtered orders with visible progress.
- **Where:** `modules/orders/*`, web `app/admin/orders/export/route.ts`, `features/admin/components/ExportOrders`
- **Follow:** `react-ts/ui.md` section 0; interview question E27
- **Done when:** outcomes 5–6, tried with 10,000 orders; tests for access, filter, formulas and special characters

## Changelog
