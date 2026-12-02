# Initial TablePlan implementation checkpoint

This checkpoint adds the App package and a dedicated registry to the approved proposal PR. It does not change `proposals/environment/tableplan.md` or claim final acceptance.

Implementation: 13 customer tools, four Infra event families, private candidates and quotes, atomic confirmations/amendments, cutoff rules, immutable disclosures, cancellation/rebooking, fulfillment and invoice reconciliation. The customer GUI uses the public Host. Twelve synthetic customer seeds provide 96 gathering histories.

Validation environment: Node 22.16.0; public runtime 1.6.0; Core 1.2.0; Playwright 1.56.1 with Chromium 141.0.7390.37; Linux. The public verifier report pins the App package SHA-256, which can be reproduced with `runtime/verify.cjs`'s `digestTree`. Browser source and test scripts are part of that package. Browser and public verifier checks were rerun after rebasing onto remote PR head `e30d128`, which includes updated shared Web Host behavior.

| Report | Evidence |
| --- | --- |
| `tests.tap` | Twelve portable domain tests and one real Agent/Infra MCP integration test |
| `public-verifier.json` | Public package, lifecycle, schema, event, isolation and portable test checks |
| `browser.json` | Real browser create/quote/confirm/amend/cancel, refresh, notices, stale form and mobile-width assertions |
| `history.json` | All 12 seeds loaded separately and retrieved through customer APIs, hashes, request sizes and monthly counts |
| `runtime-tests.txt` | Existing shared runtime regression suite (before remote main-sync rebase; Core files unchanged) |
| `web-host-tests.tap` | Updated shared Web Host regression suite after rebase |

Reproduction commands and detailed limitations are in `apps/tableplan/README.md` and `apps/tableplan/evidence/README.md`. Browser screenshots are reproducible locally under `.artifacts/tableplan/`; original-product comparison evidence is not supplied by these tests.

Remaining: real public source anchors and catalog provenance fields; reference captures and eligible-pair layout scoring; staged history selection for earlier Task sessions; dedicated eight reusable scenario fixture packages; additional browser delivery/invoice and concurrency checks; model-agent usability trials and independent review. No model API spend has occurred. All historical menu and customer data in this checkpoint is synthetic, including dates after collection.
