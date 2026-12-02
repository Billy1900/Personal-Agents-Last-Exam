# TablePlan / Spoonfed layout comparison

**Result: 7/7 measured pairs; average 0.51 — PASS against 0.50.** The unchanged reference baseline scored 0.18 before GUI adaptation (commit `0881e7a`). This is a structural metric, not pixel parity or final App acceptance. Menu and draft remain weak matches (0.22 each).

The owner authorized the [Spoonfed demo](https://api.getspoonfed.com/1329/chco-demo-site/) reference, separate demo registration and test-order creation/amendment/cancellation. On 2026-12-02 UTC, order 55 was created for 12 meals / GBP 102, amended to 13 meals / GBP 110.50 with the same order number, and cancelled. Reload showed Cancelled and GBP 0. No payment card was entered. See [workflow checks and replay notes](../../../../../docs/review/tableplan-implementation/spoonfed-exploration/README.md).

| Pair | Live reference state | Score |
| --- | --- | --- |
| menu | Lunch package expanded, empty basket, no quantities entered | 0.22 |
| draft | Ten meals, sandwich and drink counters both 10/10, before adding to basket | 0.22 |
| quote | Authenticated checkout review: twelve meals, event/delivery details and GBP 102, before Confirm | 0.54 |
| orders | Customer list containing confirmed test order 55 | 0.52 |
| detail | Initial order confirmation/details, twelve meals and GBP 102 | 0.56 |
| amendment | Existing-order checkout review: thirteen meals and GBP 110.50, before Confirm | 0.54 |
| cancellation | Cancel Order 55? dialog over the existing-order list, before Yes | 1.00 |

The quote reference is authenticated review, not the exploratory anonymous GBP 85 basket. Contact/delivery details are fictional test values. Reference URLs omit query identifiers; reach order-specific pages through the documented workflow. Account email, credentials, cookies and raw profiles are not committed. Screenshots were inspected. The footer contact is the demo site's public contact.

## Interpretation

These are corresponding business stages, not identical contracts or datasets. Spoonfed configures meal components inline, combines delivery details and checkout in a long form, and uses On Account demo ordering. TablePlan separates candidates from immutable quotes, has explicit expiry and old/new commitments, and uses synthetic USD menus and different quantities/dates. No API or policy parity is claimed.

The adapted portal uses a black horizontal navigation bar, vertically arranged menu packages with delivery availability, two-column quote/order detail pages, and an order-list side navigation. Cancellation is now available from the list and captured there, matching the reference stage; detail cancellation remains available. Mobile pages collapse to one column. All commitments and disclosure information remain accessible.

Intentional differences remain: the candidate menu has six packages and an availability panel whereas the reference Lunch category has one expanded package (column and row differences). Configuration remains a private modal rather than inline meal-component selection, so menu/draft both score 0.22 and resemble checkout more than their own reference. TablePlan shows multiple independent immutable quotes and explicit history, unlike Spoonfed's current checkout form. Reference hero imagery is not bundled; picture share differs on quote/detail/amendment. The list datasets and text differ. Cancellation's 1.00 is a capped structural result, not an assertion that the dialogs or policies are identical. These limits require human review even though the overall mean passes.

## Provenance and reproduction

Reference FACTS v9 was evaluated on live DOM in Chromium 141.0.7390.37 / Playwright 1.56.1 at 1280 × 900 CSS pixels. Exact timestamps are in `reference.json`. Screenshots cover each document (all under 2400px), preserving sticky controls and overlays. Relevant totals/counters were awaited before capture. Only test data are visible.

Candidate facts/screenshots were freshly captured on 2026-12-02 UTC using `tests/browser.cjs` against the real Web Host and Agent/Infra MCP in the synthetic `browser-tableplan` run. The candidate is the GUI adaptation revision following `0881e7a` (the commit containing this README), runtime 1.6.0 / Core 1.2.0, Node 22.16.0, Playwright 1.56.1 and Chromium 141.0.7390.37 at 1280 × 900. Captures await the relevant controls, idle state and fonts; no fixed settle delay is used. Thirteen functional/browser checks pass, including 390px overflow checks on menu, editor, quotes, order list and detail. Source and candidate facts use unchanged FACTS v9; reference facts and screenshots are unchanged. Candidate URLs and screenshot paths are in `candidate.json`.

Recapture with `TABLEPLAN_EVIDENCE=/tmp/tableplan-spoonfed-adapt node apps/tableplan/tests/browser.cjs`, then copy its candidate facts and seven JPG files here. Full workflow PNGs are in `../../workflows/`.

```sh
python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  apps/tableplan/evidence/layout/spoonfed/reference.json \
  apps/tableplan/evidence/layout/spoonfed/candidate.json \
  --title 'TablePlan and Spoonfed — adapted customer portal' \
  > apps/tableplan/evidence/layout/spoonfed/layout-compare.txt
```

Open [report/index.html](report/index.html) from a checkout. Live recapture requires authorized demo login and a new test order; order 55 is now cancelled. Use an available future delivery date. Replay notes cover asynchronous date/time fields, quantity counters and the edit form's missing Building value. Never export private order query identifiers or account credentials.

The parent directory holds historical ezCater evidence, excluded from this result. Existing ezCater service facts retain separate attribution. Independent review remains required; the layout pass does not assert final App acceptance.
