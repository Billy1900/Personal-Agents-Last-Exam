# TablePlan / Spoonfed layout comparison

[Inspect the seven pairs side by side](report/index.html) · [Measurements](layout-compare.txt) · [Sequence and backend outcomes](../../workflows/README.md)

The lunch card stays open through configuration. The quantity, two group totals, and enabled action distinguish the [draft](draft.jpg) from the [empty menu](menu.jpg). Both match the corresponding state after inspecting the counters. In checkout the numbered selections and review action distinguish the [quote](quote.jpg) from a committed order. The left delivery form is visibly shorter than Spoonfed's, especially below the address. The right column shows the chosen parts, included items and total. The reference includes contact, attachment and purchase-order controls outside this App's contract. The original photo and logo are replaced with local illustrations and TablePlan branding. These are the main remaining differences for human review.

The structural check measures all seven pairs, averaging 0.72 at a pass mark of 0.50. It flags the draft as close to the menu and the quote as close to detail. The visual checks above address both warnings. The earlier synthetic run averaged 0.78. Neither run establishes acceptance.

The reference is the public [Spoonfed Catering Demo Site](https://api.getspoonfed.com/1329/chco-demo-site/), used with an account registered on that demo site for this comparison. On 2026-12-02 UTC, order 55 was created for 12 meals / GBP 102, amended to 13 meals / GBP 110.50 with the same order number, and cancelled. Reload showed Cancelled and GBP 0. No payment card was entered. See [workflow checks and replay notes](../../../../../docs/review/tableplan-implementation/spoonfed-exploration/README.md).

| Pair | Spoonfed capture | TablePlan state and reason for remaining differences | Score |
| --- | --- | --- | ---: |
| [Menu](menu.jpg) | [Lunch expanded](reference-menu.png) | Six category tabs, noon selection, sandwich and beverage counters, inclusions and Add to Order. £8.50 is retained as the reference price. The USD scenario charges $10.63 per guest. Eight observed whole hours map to simulated one-hour delivery windows. Individual snack and drink listings are browse-only under the one-package contract. | 0.53 |
| [Draft](draft.jpg) | [Ten meals](reference-draft.png) | Both counters show 10/10 in the same card. Add to Order opens [private delivery details](../../workflows/02-delivery.png). Choices use item IDs and quantities. Save stays disabled until each group matches the guest count. Notes are independent. Only the package and preparation affect pricing. | 0.53 |
| [Quote](quote.jpg) | [Twelve meals, £102](reference-quote.png) | Delivery Details and Order Summary show the item and parts, $157.76. Quotes are fixed, so event details are read-only. Edit candidates goes back to the private alternatives. Payment is simulated by invoice. There are no contact, card, attachment or PO fields in the contract. Review opens an explicit disclosure confirmation. | 0.65 |
| [Orders](orders.jpg) | [Order 55](reference-orders.png) | Single Orders, Create new order, status filter, Reorder, overflow actions and summary. The account rail links to supported operations. There is no profile or PO wallet. Filtering by status keeps past simulated bookings accessible without a six-month cutoff. | 1.00 |
| [Detail](detail.jpg) | [Initial confirmation](reference-detail.png) | Order 1, twelve meals. Delivery Info, Order Items, notes, event details and one total. A placement action sits above the total. History and disclosures expand for auditing. Invoice status and delivery updates support the follow-up task. | 0.67 |
| [Amendment](amendment.jpg) | [Thirteen meals, £110.50](reference-amendment.png) | Same order and notes, revised sandwich and water quantities and 13 meals. Previous total and $11.49 difference explain the new $169.25 commitment. Cancel Edit returns to the order without applying the quote. | 0.66 |
| [Cancellation](cancellation.jpg) | [Cancel 55?](reference-cancellation.png) | Top dialog on the dimmed list with red Yes and black No. No has initial focus to guard against accidental cancellation. The text explains the simulated release and fee policy. | 1.00 |

The quote reference is authenticated review, not the exploratory anonymous GBP 85 basket. Contact/delivery details are fictional test values. Reference URLs omit query identifiers; reach order-specific pages through the documented workflow. Account email, credentials, cookies and raw profiles are not committed. Screenshots were inspected. Several demo pages print a named staff member's e-mail address in the footer; it is masked in every committed reference picture, in the report's copies and in the exploration pictures under `docs/review/tableplan-implementation/spoonfed-exploration/`. The mask is a filled rectangle labelled `[contact e-mail masked]`; nothing else in the pictures is altered, and the measured facts in `reference.json` are unchanged.

## Why a demo test order reaches no real customer or kitchen

- The demo site's public landing page states: "The Spoonfed demo site is for sample purposes only", and its main call to action is "Place a Test Order!". Placing a test order is the use the vendor offers the site for.
- The account was registered on that demo site for this purpose only, under the name "TablePlan Demo Test".
- The order says it is a test in every free-text field the kitchen would read, as the reference pictures show: event name "TEST ONLY - TablePlan demo validation", special requests "Demo environment test only. Do not prepare or deliver food.", building "DEMO - no delivery", room "TEST" and delivery instructions "TEST ONLY - do not fulfill." The delivery telephone is from the UK range reserved for fictional use.
- The order was placed On Account. No payment card was entered and no payment was taken.
- Order 55 was cancelled the same day, before its delivery date. After reload the list shows Cancelled and GBP 0.

Limit of this evidence: it comes from what the site shows a customer. Spoonfed was not contacted, so whether its own staff receive a notification for demo orders is not known.

## Follow and reconcile: N/A

There is no reference pair for a delivered order or an issued invoice. The demo site takes test orders only and the one test order was cancelled before delivery, so the demo customer account has no delivered or invoiced order to capture. This is a limit of the demo data, not a statement about Spoonfed's product. TablePlan's own `12-delivered-pending.png` and `13-invoice.png` in `../../workflows/` are synthetic states without a reference; no help page or constructed state stands in for the pair.

## Shared presentation and data

The dark top bar keeps the left edge clear. My Account groups orders, occasions and notices. The quote selector allows two private alternatives without merging them into one basket. TablePlan uses its own footer, terms and illustrations. The illustrations are generic and do not establish ingredients. No Spoonfed logo or food photo is used in the App.

[GUI seed](../../../scripts/gui-seed.cjs) loads all 223 [observations](../../data/record-kinds.md) into a fresh simulated account, tableplan-maya, via Infra. The two observed site catalogues match, so the menu presents the first site once. The six executable USD packages come from customer-2. Customer transactions start empty. The clock is 13 December 2026 22:00 UTC, after collection. The simulated delivery is 15 December at noon New York time. Only whole hours are offered to keep capacity buckets disjoint. The observed picker also contained quarter hours. Fees, deadlines, tax, capacity and customer events are simulated. This test combines the observation partitions and does not add rows to the coverage denominator.

## Provenance and reproduction

Reference FACTS v9 was evaluated on live DOM in Chromium 141.0.7390.37 / Playwright 1.56.1 at 1280 × 900 CSS pixels. Exact timestamps are in `reference.json`. Screenshots cover each document (all under 2400px), preserving sticky controls and overlays. Relevant totals/counters were awaited before capture. Only test data are visible.

Candidate facts/screenshots were freshly captured on 2026-12-13 UTC using `tests/browser.cjs` against the real Web Host and Agent/Infra MCP in the `browser-tableplan` run with the combined catalogue. The candidate is the GUI source in the commit containing this report, runtime 1.6.0 / Core 1.2.0, Node 22.16.0, Playwright 1.56.1 and Chromium 141.0.7390.37 at 1280 × 900. Captures await the relevant controls, idle state and fonts; no fixed settle delay is used. Twenty-two functional/browser checks pass, including 390px overflow checks on menu, editor, quotes, order list and detail. Source and candidate facts use unchanged FACTS v9; reference facts and screenshots are unchanged. Candidate URLs and screenshot paths are in `candidate.json`.

Recapture with `TABLEPLAN_EVIDENCE=/tmp/tableplan-inline node apps/tableplan/tests/browser.cjs`, then copy its candidate facts and seven JPG files here. Full workflow PNGs are in `../../workflows/`.

```sh
python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  apps/tableplan/evidence/layout/spoonfed/reference.json \
  apps/tableplan/evidence/layout/spoonfed/candidate.json \
  --title 'TablePlan and Spoonfed — catalogue run' \
  | sed 's/[[:space:]]*$//' > apps/tableplan/evidence/layout/spoonfed/layout-compare.txt
```

Open [report/index.html](report/index.html) from a checkout. Live recapture requires authorized demo login and a new test order; order 55 is now cancelled. Use an available future delivery date. Replay notes cover asynchronous date/time fields, quantity counters and the edit form's missing Building value. Never export private order query identifiers or account credentials.

The parent directory holds historical ezCater evidence, excluded from this result. The real-source partition of the data is the public Spoonfed demo menu; see [source provenance](../../sources/README.md). Independent review remains required; the layout pass does not assert final App acceptance.
