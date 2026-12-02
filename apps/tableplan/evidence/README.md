# TablePlan implementation evidence

Status: initial runnable implementation, not final acceptance. Approved proposal remains unchanged. All checks below are reproducible; generated reports belong in `.artifacts/tableplan/` and must be regenerated against the reviewed commit/package hash.

| Requirement | Current executable evidence | Remaining work |
| --- | --- | --- |
| Independent candidates and quotes | Business tests; browser draft/quote sequence | Additional multi-candidate browser comparison |
| Confirmation and disclosure | Business and real MCP retry tests; browser confirmation | Lost transport acknowledgement injection (current MCP test replays after discarding the first result at client logic level) |
| Same-order amendment and capacity | Business tests; real MCP failed amendment; browser successful amendment | Concurrent two-process race test |
| Cutoff, cancellation and rebooking | Business boundary/extension/rebooking tests; browser cancellation and stale form | Dedicated reusable smoke scenario packages |
| Delivery and invoices | Business event and exact invoice tests | Browser delivery/invoice sequence and corresponding screenshots |
| Public Core integration | Public verifier; real Agent/Infra process tests | Independent reviewer rerun |
| Historical dataset | 12 seeds / 96 histories; generator and seed-by-seed MCP readback | Real-source fact partition; scenario-time history selection; expanded provenance/type breakdown |
| GUI | Public Host; browser workflow and mobile-width assertions | Reference access/capture, reference pairing, layout measurement and human review |
| Agent usability | Not run | Two recorded model configurations, ordinary and cutoff-change trials |

## Commands and reports

See the App README for commands. `tests/browser.cjs` writes ordered menu, draft, quote, confirmation, amendment, cancellation and mobile screenshots plus `browser.json`. `scripts/verify-history.cjs` writes `history.json` with hashes, measured bytes, per-seed readback and date counts. `runtime/cli.cjs verify` produces the package hash and public-runtime check results.

The seed size figures in the reviewer reply were targets. Use the generated manifest for actual byte counts. No padding is added to meet a target minimum.

## Planned reference pairs

| TablePlan state | Reference state to capture | Measurement status |
| --- | --- | --- |
| Menu and package selection | ezCater caterer/menu selection | Not captured |
| Gathering/draft editor | Delivery and quantity configuration | Not captured |
| Quote/confirmation | Order review and pricing summary | Not captured |
| Orders list | Customer orders | Access not yet assessed |
| Order detail | Order status and details | Access not yet assessed |
| Amendment comparison | Order modification/review | Access not yet assessed |
| Cancellation confirmation | Cancellation workflow | Access not yet assessed |

Reference navigation starts at https://www.ezcater.com/. These are capture targets, not claims that an equivalent public page has been found. Use live pages or MHTML captured from a live authorized session for layout measurement. Keep MHTML outside Git. Genuine sign-in-only states need documented N/A; failed expected captures remain incomplete. Every eligible pair needs a score, with complete average at least 0.5. Functional tests do not establish visual fidelity.
