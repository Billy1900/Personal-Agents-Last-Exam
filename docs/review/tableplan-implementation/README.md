# TablePlan implementation and follow-up verification

The primary reference is the Spoonfed Catering Demo Site. Renewed plan approval is pending. The App implements thirteen customer tools, four Infra event families, private alternatives, atomic confirmations/amendments, immutable merchant disclosures, cutoff rules, cancellation/rebooking, fulfillment and invoices through the public Host.

The [data report](../../../apps/tableplan/evidence/data/record-kinds.md) covers the 13 December Spoonfed capture and the twelve history seeds. The browser loads all 223 observations in a fresh account and then repeats booking and cancellation on a task export. Model trials predate these changes. The eight regression scenarios use separate fixtures. The original model trials still show historical ezCater facts.

| Report | Evidence |
| --- | --- |
| [tests.tap](tests.tap) | 23 tests including observation boundaries and foreign keys, domain, real MCP, six history-selection boundaries, concurrency, dropped acknowledgement and staged replay |
| [public-verifier.json](public-verifier.json) | Public package digest, lifecycle, schema, events, isolation and portable checks |
| [scenarios.json](scenarios.json) | Eight scenarios, 68 checked steps |
| [browser.json](browser.json) | Twenty-six browser checks with a per-screenshot state log including reload and Back/Forward on page addresses, independent alternatives, rebooking, ETA, delivery and invoice |
| [booking.json](booking.json) | Twelve accounts at three clocks, capacity and invoice checks, initial order diversity |
| [history.json](history.json) | Twelve separate seed loads and API readback, hashes, request sizes, dates, types and source partitions |
| [catalogue-trials.json](catalogue-trials.json) | Four structured catalogue trials at low and medium reasoning, including failed attempts. Exact checks pass 2/4. |
| [catalogue-trial-review.json](catalogue-trial-review.json) | Offline readback review passes 4/4 with a precisely scoped address equivalence. |
| [delivery-review.md](delivery-review.md) | Verification matrix, reproduction steps and pending judgments |
| [model-smoke.json](model-smoke.json) | Historical trials on the old smoke data only |
| [runtime-tests.txt](runtime-tests.txt) | Prior shared runtime regression suite; Core unchanged by this follow-up |
| [web-host-tests.tap](web-host-tests.tap) | Prior updated Host regression suite; Host unchanged by this follow-up |

Validation environment: Node 22.16.0, runtime 1.6.0, Core 1.2.0, Playwright 1.56.1, Chromium 141.0.7390.37 on Linux. The catalogue trials use ChatGPT-authenticated Codex CLI 0.177.4 with native tools disabled and the real Agent MCP tool surface. Total recorded input/output usage: 472,149 tokens for recorded steps; no API credential or estimated dollar cost. Four trials are limited smoke evidence.

[Active Spoonfed evidence](../../../apps/tableplan/evidence/layout/spoonfed/README.md) compares all seven states against the captured live DOM. Inspect the [side-by-side screenshots](../../../apps/tableplan/evidence/layout/spoonfed/compare.html) and the action taken on each page. See [ordered evidence](../../../apps/tableplan/evidence/workflows/README.md) for outcomes and limitations.

Historical ezCater [layout evidence](../../../apps/tableplan/evidence/layout/README.md) retains all seven requested pairs: candidate measurements and screenshots exist; Firefox subsequently captured three original states (menu 0.40, draft 0.39, provisional cart pricing 0.11). The scored-subset average is 0.30. Four order-related states remain missing, so the overall result is incomplete, with no final-acceptance claim. The accessible help article is not used as a workflow layout reference. This historical result is superseded by the complete Spoonfed capture above; independent review remains required.

Reproduction and limitations: [App README](../../../apps/tableplan/README.md), [evidence index](../../../apps/tableplan/evidence/README.md). Reports are outside the App so its verifier digest does not recursively include itself.

[Firefox capture/replay record](firefox-reference.json): the live session produced three reference states, but a subsequent fresh-session helper replay was blocked again. Access remains intermittent; the helper is syntax-checked and its failed replay is retained rather than reported as passing.

[Low-frequency Firefox follow-up](firefox-low-frequency.json): one session, 60/90/120-second wait windows, one actual refresh. The anonymous checkout sequence reached the real sign-up/sign-in requirement. The scored-pair count remains 3/7; the access-gate screenshot is not used as an order-page reference.

[Spoonfed live exploration](spoonfed-exploration/README.md): menu, selection, basket persistence/editing, independent demo registration and authenticated checkout review verified. Order 55 was subsequently created, amended from 12 to 13 meals, and cancelled; reload verified the cancelled state and GBP 0.

## Remaining GUI work closed out

The follow-up replaces the six expanded menu cards with package navigation and one expandable package, and replaces the modal draft editor with inline configuration. Three additional browser assertions cover package selection/collapse without writes, retained input and updated minimum guests on package changes, and returning from candidate editing without changing its saved revision. Existing stale-form, same-order amendment, cancellation/rebooking, delivery/invoice and mobile checks still pass. No domain rules or original-reference facts were changed.

Reviewer discussion was reread during this follow-up. The plan approval is recorded for `5977c2e` (not final implementation acceptance). The three clarification requests were answered in the existing PR comment: distinction from Plateway's cart/fulfillment model; `draft.save` creates an occasion when its ID is omitted; and isolated per-customer seeds are loaded/read back separately rather than as a single aggregate request. Implementation evidence remains the domain/MCP tests, history loader/report and GUI sequence linked above. Source suitability, simplified guarantees/cancellation and the final scope remain reviewer judgments; this report does not self-approve them.
