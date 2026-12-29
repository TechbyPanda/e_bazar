# Code review: easier to read (M25)

What was hard to read in this project, what changed and why. Reviewed on 2026-12-29: all of `apps/api/src` and `apps/web`. The
existing tests passed after every step, so the readability changes didn't change what the shop does. Real bugs found on the way
were fixed in commits of their own.

## The rules we used

| Rule                                                                        | Official guide                                                                                                              |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Work a value out while rendering; use an effect only to reach outside React | [You might not need an effect](https://react.dev/learn/you-might-not-need-an-effect)                                        |
| Measure in `useLayoutEffect`, so nobody sees a jump                         | [useLayoutEffect](https://react.dev/reference/react/useLayoutEffect)                                                        |
| Code of one feature stays together; shared code lives outside features      | [Next.js project structure](https://nextjs.org/docs/app/getting-started/project-structure)                                  |
| Resolvers are thin: the rules live in the service                           | [Thinking in graphs](https://graphql.org/learn/thinking-in-graphs/)                                                         |
| One place writes every error answer                                         | [Express error handling](https://expressjs.com/en/guide/error-handling.html)                                                |
| Unexpected errors are logged, never shown                                   | [OWASP error handling](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)                      |
| Change a list inside the database, not by reading and writing it back       | [MongoDB updates with a pipeline](https://www.mongodb.com/docs/manual/tutorial/update-documents-with-aggregation-pipeline/) |

## What was hard to read, and what changed

### API

| Hard to read                                                         | Now                                                                            |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| The same rules for ids, pages, texts and dates written in many files | One file, `validation/rules.ts`; a rule that only one module needs stays there |
| Sign-in code did several things in one function                      | Small steps named after what they do: `readBearerToken`, `verifyAccessToken`   |
| Discounts, gift cards and the invoice were added up in one long go   | One step per line, in the order in which the buyer sees them                   |
| The orders repository held both daily work and reports               | Reports moved to `orders.reports.repository.ts`                                |
| "How is this order paid?" was decided in two places                  | One function, `getPaymentFields`, for online and store orders                  |

### Web

| Hard to read                                                               | Now                                                                                                                        |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Shared code lived in one feature: prices in `products`, buttons in `admin` | `lib/` (`money.ts`, `indianDay.ts`, `getPageHref.ts`), `components/ui/` (`Pager`, `Avatar`) and `styles/shared.module.css` |
| `Customer` meant an account in one place and an address in another         | `DeliveryDetails` for what checkout asks                                                                                   |
| `OrderPlaced` showed any order, not only a new one                         | `SingleOrder`                                                                                                              |
| Four types described one page of a list                                    | One: `Page<Item>` in `types/shared.types.ts`                                                                               |
| The checkout form had its own copies of the form fields                    | It uses `TextField`, `TextAreaField` and `FormError` like every other form                                                 |
| Comments that described older code                                         | Corrected or removed                                                                                                       |

### Left as it is, on purpose

- The three small on/off buttons in the admin tables look alike, but each has its own words and rules. One shared button would
  need more settings than it saves.
- `AppError.ts` has many tiny classes. The names make the services easy to read.

## Bugs found and fixed

| Bug                                                                                                                           | Fix                                                         |
| ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| After a refused order, the choice went back to cash while the button still said `Pay ₹…`; pressing it again ordered with cash | `lib/submitWithoutReset.ts`: the form keeps what was chosen |
| Two products added at the same moment: one was lost                                                                           | The database changes one line instead of the whole list     |
| A payment of the wrong amount was kept without an order                                                                       | It is sent back                                             |
| A payment that failed first and was paid too late could be missed                                                             | The worker looks at failed ones too, for a day              |
| Without `NODE_ENV`, a server counted as a developer's computer: the demo accounts could be made on it                         | It counts as production                                     |
| On a phone, Back from an order went to the wrong place in the list                                                            | `OrderPanel` remembers the place                            |
| A broken address or character set answered 500                                                                                | 400 and 415                                                 |
| When MongoDB couldn't be reached, the log didn't say why                                                                      | The reason is in the log, without the connection text       |

Still open, all unlikely: see [later.md](later.md#found-in-the-code-review-m25).
