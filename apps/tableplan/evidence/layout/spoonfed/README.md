# TablePlan / Spoonfed layout baseline

**Result: 7/7 measured pairs; average 0.18 — FAIL against 0.50.** Coverage is complete; visual similarity is not passing. The existing TablePlan GUI has not yet been adapted to Spoonfed.

The owner authorized the [Spoonfed demo](https://api.getspoonfed.com/1329/chco-demo-site/) reference, separate demo registration and test-order creation/amendment/cancellation. On 2026-12-02 UTC, order 55 was created for 12 meals / GBP 102, amended to 13 meals / GBP 110.50 with the same order number, and cancelled. Reload showed Cancelled and GBP 0. No payment card was entered. See [workflow checks and replay notes](../../../../../docs/review/tableplan-implementation/spoonfed-exploration/README.md).

| Pair | Live reference state | Score |
| --- | --- | --- |
| menu | Lunch package expanded, empty basket, no quantities entered | 0.17 |
| draft | Ten meals, sandwich and drink counters both 10/10, before adding to basket | 0.17 |
| quote | Authenticated checkout review: twelve meals, event/delivery details and GBP 102, before Confirm | 0.13 |
| orders | Customer list containing confirmed test order 55 | 0.26 |
| detail | Initial order confirmation/details, twelve meals and GBP 102 | 0.11 |
| amendment | Existing-order checkout review: thirteen meals and GBP 110.50, before Confirm | 0.13 |
| cancellation | Cancel Order 55? dialog over the existing-order list, before Yes | 0.33 |

The quote reference is authenticated review, not the exploratory anonymous GBP 85 basket. Contact/delivery details are fictional test values. Reference URLs omit query identifiers; reach order-specific pages through the documented workflow. Account email, credentials, cookies and raw profiles are not committed. Screenshots were inspected. The footer contact is the demo site's public contact.

## Interpretation

These are corresponding business stages, not identical contracts or datasets. Spoonfed configures meal components inline, combines delivery details and checkout in a long form, and uses On Account demo ordering. TablePlan separates candidates from immutable quotes, has explicit expiry and old/new commitments, and uses synthetic USD menus and different quantities/dates. No API or policy parity is claimed.

The candidate menu has several packages; this reference Lunch category has one expanded package. Reference configuration is inline versus the candidate modal. Reference checkout/amendment have a 64px black header, hero imagery and right summary column; the candidate has a persistent 215px left rail and compact quote cards. Lists differ in row count and content. Candidate cancellation overlays order details; Spoonfed overlays the list. These differences affect the metric and its nearest-page warnings. Subsequent GUI review must address or explicitly accept them; the low scores are retained.

## Provenance and reproduction

Reference FACTS v9 was evaluated on live DOM in Chromium 141.0.7390.37 / Playwright 1.56.1 at 1280 × 900 CSS pixels. Exact timestamps are in `reference.json`. Screenshots cover each document (all under 2400px), preserving sticky controls and overlays. Relevant totals/counters were awaited before capture. Only test data are visible.

Candidate facts/screenshots are reused from the existing `browser-tableplan` run, runtime 1.6.0 / Core 1.2.0, Chromium 141.0.7390.37, at the same viewport. GUI code has not changed since capture (implementation base `1fae563` plus follow-up `4723de7`). This is a baseline, not a fresh functional rerun or an adapted interface. Candidate URLs and screenshot paths remain in `candidate.json`.

```sh
python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  apps/tableplan/evidence/layout/spoonfed/reference.json \
  apps/tableplan/evidence/layout/spoonfed/candidate.json \
  --title 'TablePlan and Spoonfed — complete workflow baseline' \
  > apps/tableplan/evidence/layout/spoonfed/layout-compare.txt
```

Open [report/index.html](report/index.html) from a checkout. Live recapture requires authorized demo login and a new test order; order 55 is now cancelled. Use an available future delivery date. Replay notes cover asynchronous date/time fields, quantity counters and the edit form's missing Building value. Never export private order query identifiers or account credentials.

The parent directory holds historical ezCater evidence, excluded from this result. Existing ezCater service facts retain separate attribution. Remaining work is GUI adaptation, new candidate capture, scoring and updated package verification. This baseline does not assert final App acceptance.
