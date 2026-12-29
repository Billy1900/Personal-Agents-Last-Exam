# TablePlan storefront acceptance

The [review walkthrough](birley-walkthrough.md) informs this checklist. See [Birley comparisons](../../../apps/tableplan/evidence/layout/birley/README.md) for the current storefront. The account order screens and cross-account run below use Birley prices. Other screens below retain the Orchard regression for synthetic boundary cases. No visual scores are assigned.

The [Phase 9.4 audit](phase-9-audit.md) records single-action additions, required bundle choices, address dialogs and profile changes. The [Birley browser replay](../../../apps/tableplan/evidence/layout/birley/flow.json) includes 1280 px and 390 px captures. Additional 320 px checks run without storing screenshots.

## Customer screens

| Screen and evidence | Checks passed in the simulation |
| --- | --- |
| [Entry](screens/start-mobile.png) and [delivery](screens/delivery.png) | Invalid postcode, refused postcode, unobserved destination, weekday schedule, weekend and closure. The synthetic scenario exposes 12 half-hour slots. The imported replay offers only observed slots. |
| [Desktop menu](screens/lunch.png), [mobile menu](screens/lunch-mobile.png) and [product choices](screens/options-mobile.png) | Five breakfast and seven lunch categories, category selection, required options, quantity bounds, regional availability and pricing. |
| [Basket](screens/basket-mobile.png) | Separate lines for repeated adds, unit prices, subtotal, VAT and £35 pre-tax minimum. The [import test](../../../apps/tableplan/tests/import-browser.cjs) changes the delivery for five wraps, checks £36.75, blocks a sold-out selection, then confirms £36.25 on return. |
| [Address](screens/address.png), [checkout](screens/checkout-mobile.png) and [profile](screens/profile-mobile.png) | Saved address editing and removal, separate billing, contact validation, PO, voucher, preferences, manual contact overrides and saved draft reload. |
| [Quote](screens/quote.png) and [confirmed order](screens/order.png) | Selected historical quote survives reload. An outdated quote cannot be confirmed. Terms are required, marketing is independent, and the review action creates no order before confirmation. |
| [Change](screens/change.png) and [cancel](screens/cancel.png) | Edit cancellation and review Back leave the original intact. A confirmed change retains the original revision and updates £35.16 to £57.16. No and Escape preserve the order. Yes leaves zero due. |
| [Account orders](screens/orders-1280.png) and [delivery and invoice](screens/detail-390.png) | Date range, search, status, item choices, VAT, PO, invoice totals, locked historical orders, invalid links, Back/Forward, reordering and confirmation reload. |

## Cross-account run

[Browser results](acceptance.json) come from [the twelve-account test](../../../apps/tableplan/tests/acceptance-browser.cjs). Two independent local Hosts each load six accounts in turn. Widths rotate through 390, 1280, 320 and 768 CSS pixels, three accounts per width. The test checks document width on the landing page, order list, each detail, basket, checkout, quote and reloaded confirmation. This samples responsive layouts in Chromium. It does not establish device or cross-engine parity.

Each account expands the time range to All and checks eight orders against its seed. Across 96 orders this covers 473 item lines, 80 issued invoices and 16 cancellations. Each account reorders its first order, visits Profile and returns to the basket, checks contact defaults and cleared PO, obtains a current quote and confirms a ninth order. After reload, the new amounts match the quote and all prior orders and invoices match the seed exactly. All writes use temporary state.

The [Orchard flow](sterling.json) also covers declining basket replacement, navigation after a malformed or unknown order link and cancellation. Unsaved baskets survive account navigation within the same revision. Save before reloading. Only the selected quote ID is recorded in its history entry.

## Venue and handoff checks

The [Phase 9.6 comparison](history-delivery.json) covers all 12 synthetic accounts. Each [visit](../../../apps/tableplan/scripts/history-contexts.cjs) has a venue context and a separate special request. For the first theatre rehearsal, the special request identifies the stage door. The [contact panel](screens/detail-390.png) names Lantern Theatre and Studio A and tells the courier which buzzer to press. The eight outdoor garden visits have no building or room. Optional directions may be empty when the existing request already identifies the handoff.

| Field | Previously filled | Now filled | Distinct nonempty values |
| --- | ---: | ---: | ---: |
| Building | 0 | 88 | 11 |
| Room | 0 | 64 | 57 |
| Delivery instructions | 31 | 76 | 76 |
| PO number | 32 | 32 | 32 |

The [comparison script](../../../apps/tableplan/scripts/history-delivery.cjs) counts final orders once, including cancellations. With a pre-migration directory it also compares the complete seed objects, allowing changes only to these four fields in candidate revisions, quotes, orders and merchant disclosures. It preserves the presence of a PO on the same orders. Prices, baskets, dates, contact identities, street addresses, special requests, settlements and all other fields matched the local Phase 9.5 baseline. The baseline is outside the repository. Running the script without an argument verifies the current revision and disclosure consistency and prints the current counts.

The [browser run](acceptance.json) checked the contact panel in every order and the stored contact details of each disclosure. Reordering retained the building, room and delivery instructions while clearing the previous PO. [Task export checks](booking.json) include field coverage by account. The [history readback](history.json) also checked the corresponding candidate, quote and invoice data through MCP.

## Reproduction and limits

Run the [App verification commands](../../../apps/tableplan/README.md) from the repository root. Browser outputs live in `.artifacts/tableplan/{sterling,import,acceptance}`. [Business and integration tests](tests.tap), [public verification](public-verifier.json), [history readback](history.json) and [36 task export checks](booking.json) cover server state independently. [Compatibility scenarios](scenarios.json) and the [older browser suite](browser.json) retain archived inputs.

The project owner confirmed permission. The [separate merchant survey](../../../apps/tableplan/evidence/data/birley/README.md) now covers multiple locations. Exact cutoff enforcement remains a simulation assumption. The [offline import report](../../../apps/tableplan/evidence/import/coverage.md) exercises synthetic targets only. Delivery and invoices are simulated. No real payment, email, refund or customer order was initiated. The old Spoonfed comparisons remain historical.

## Phase 9.7 gallery checks

The [offline check](../../../apps/tableplan/tests/birley-gallery.cjs) opens the generated gallery at 1280 × 900 and 390 × 844. It verifies navigation targets, image loading, pair membership and [native frame dimensions](../../../apps/tableplan/evidence/layout/birley/frames.json). The 42 comparisons include six viewport drawers and four address forms. The forms use matching content widths of 538 and 328 px with natural heights. Four supplemental local viewport images preserve their dialog context. Full pages retain their own heights and the documented merchant mobile checkout overflow.

Nine local states cover two validation errors, saved-address checkout, quote, detail, amendment review and result, and cancellation dialog and result. The visitor account had no orders. Delivery and invoicing remain unobserved. Review visual differences in the [gallery notes](../../../apps/tableplan/evidence/layout/birley/README.md).

## Phase 9.9 transaction results

The [recorded flow](../../../apps/tableplan/evidence/layout/birley/flow.json) uses a fresh Host and the fictional default account for each basket. The [gallery](../../../apps/tableplan/evidence/layout/birley/compare.html#bundle-error) shows a missing salad and an excessive quantity. The browser recovers with a valid salad choice and checks that a rejected quantity leaves the previous two lines and £39.90 intact. The [confirmed amendment](../../../apps/tableplan/evidence/layout/birley/compare.html#changed) and [cancelled order](../../../apps/tableplan/evidence/layout/birley/compare.html#cancelled) preserve the original revisions and show the updated amount due.

At 320, 390, 768 and 1280 px the test checks the text, a single visible text rectangle and no document overflow on both quote and change. Sandwich totals are £39.00 and £45.50. The Classic Platter & Salad Lunch Bundle totals are £145.50 and £291.00. Screenshots record the sandwich workflow. Both baskets have persisted cancellation receipts.
