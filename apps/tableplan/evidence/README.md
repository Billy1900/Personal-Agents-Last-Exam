# TablePlan implementation evidence

Status: functional follow-up implemented; Spoonfed GUI adaptation and seven-pair measurement completed; independent review remains pending. The proposal now names Spoonfed as the primary reference; the business scope is unchanged. Reports are stored [outside the App package](../../../docs/review/tableplan-implementation/README.md), avoiding a self-referential package hash.

| Requirement | Evidence |
| --- | --- |
| Private alternatives and confirmation | Domain/MCP tests and browser comparison of two confirmable quotes |
| Atomicity and retry | Two real Agent processes race for capacity; transport proxy drops a committed confirmation response; identical retry preserves one order/disclosure |
| Lifecycle and isolation | Eight reusable scenario fixtures, 68 checked steps: confirmation, amendment, shortened cutoff, stale capacity, privacy/dietary, cancel/rebook, delivery/invoice, multiple accounts |
| History | Twelve seeds, 96 histories; real MCP readback; timestamp/type/provenance counts; six selection boundaries and staged-event replay |
| Real-source partition | [Coverage and limits](data/record-kinds.md), [HTML report](data/real-data-report.html), [monthly ledger](data/monthly.csv) and [checker output](data/real-data-report.md) for 223 observed records across two sites |
| GUI workflows | [Nineteen browser checks](../../../docs/review/tableplan-implementation/browser.json), ordered screenshots, reload and Back/Forward on page addresses, delivery/pending invoice/final invoice and mobile layout |
| Model usability | Four gpt-6-astra trials across low/medium reasoning and ordinary/changed-cutoff tasks; all passed; failed tool attempts retained |
| Original-product layout | Spoonfed: 7/7 measured pairs, average 0.72 (PASS at 0.50; lowest pair draft 0.51); live test-order creation, same-order amendment and cancellation verified. Prior ezCater 3/7 results are historical only |

## GUI reference pairs

The 13 December catalogue run reuses the 2 December live Spoonfed DOM facts at 1280 × 900. See [state mapping and differences](layout/spoonfed/README.md) and the [side-by-side report](layout/spoonfed/report/index.html). Scores are the `gui-layout-compare` structural score (0 to 1); the run passes at an average of 0.50.

| Workflow | Reference picture | TablePlan picture | Score |
| --- | --- | --- | --- |
| Browse the menu | [reference-menu.png](layout/spoonfed/reference-menu.png) | [menu.jpg](layout/spoonfed/menu.jpg) | 0.52 |
| Configure a draft | [reference-draft.png](layout/spoonfed/reference-draft.png) | [draft.jpg](layout/spoonfed/draft.jpg) | 0.51 |
| Review a quote before confirming | [reference-quote.png](layout/spoonfed/reference-quote.png) | [quote.jpg](layout/spoonfed/quote.jpg) | 0.65 |
| List orders | [reference-orders.png](layout/spoonfed/reference-orders.png) | [orders.jpg](layout/spoonfed/orders.jpg) | 1.00 (capped) |
| Order detail | [reference-detail.png](layout/spoonfed/reference-detail.png) | [detail.jpg](layout/spoonfed/detail.jpg) | 0.66 |
| Amend the same order | [reference-amendment.png](layout/spoonfed/reference-amendment.png) | [amendment.jpg](layout/spoonfed/amendment.jpg) | 0.66 |
| Cancel an order | [reference-cancellation.png](layout/spoonfed/reference-cancellation.png) | [cancellation.jpg](layout/spoonfed/cancellation.jpg) | 1.00 (capped) |
| Follow delivery and reconcile the invoice | N/A | [12-delivered-pending.png](workflows/12-delivered-pending.png), [13-invoice.png](workflows/13-invoice.png) | N/A |
| **Average of the seven measured pairs** | | | **0.72, pass** |

N/A reason: the demo site takes test orders only and the one test order was cancelled before delivery, so the demo customer account has no delivered or invoiced order to capture. The pair is left out of both measurement lists. No help page or constructed state stands in for it; the proposal records this workflow as N/A.

See [source evidence](sources/README.md), [workflow screenshots](workflows/README.md) and [active layout report](layout/spoonfed/README.md). The real-source facts come from the reference product's public menu page; no help page is used as a substitute for an original-product workflow capture.

The model runner uses ChatGPT-authenticated Codex CLI as a JSON action policy with native tools disabled. Only the thirteen declared customer tools are dispatched to real Agent MCP; event injection belongs to the test harness. Four trials used 497,786 input/output tokens in total (including repeated prompt context). No metered API credential or dollar conversion was used. The report includes actual actions, responses, usage, failures and final state assertions. This is a small smoke test, not a statistical performance benchmark. Repeating `scripts/model-smoke.cjs` consumes subscription quota.

See the App README for reproduction commands. Source-fact suitability and visual fidelity still require human review. The actual byte counts and package digest are recorded in the manifest and public verifier; no minimum-size padding is used.
