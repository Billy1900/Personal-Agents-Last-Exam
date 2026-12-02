# Spoonfed reference transition

The owner authorized switching TablePlan's primary interaction and layout reference from ezCater to [Spoonfed's Catering Demo Site](https://api.getspoonfed.com/1329/chco-demo-site/) on 2026-12-02. TablePlan's independent name, synthetic business rules and runtime integration remain unchanged. No claim of Spoonfed API or policy parity is made.

**Status: INCOMPLETE — 0/7 measured pairs.** `reference.json` retains every required state as unmeasured. The existing candidate captures predate this switch; the GUI has not yet been adapted. The parent directory's ezCater screenshots, facts, scripts and 3/7 report are historical evidence, not Spoonfed measurements.

## Access findings

On 2026-12-02, a real Playwright/Chromium session on the development host received HTTP 200 for the demo landing page, with title “Catering Demo Site”. It displayed “Place a Test Order!”, a sample-only notice, delivery/pickup selection and Campus 1/Campus 2. A separate navigation rendered the Login page and Register link. No account was created and no order was submitted. Raw exploratory output remains temporary and is not a reproducible layout capture.

[Spoonfed's official case study](https://www.getspoonfed.com/case-study/the-university-of-sheffield) describes customer order placement, editing and cancellation. This establishes product relevance, not that this particular demo tenant exposes every operation. Complete lifecycle access remains to be verified.

## Live workflow test follow-up

[Live exploration results](../../../../../docs/review/tableplan-implementation/spoonfed-exploration/README.md) now verify menu configuration, GBP 85 basket creation, editing to GBP 102 with reload persistence, owner-authorized demo registration and authenticated checkout review. Confirm remains unsubmitted pending explicit authorization after automatic approval rejected that action. Four existing-order states remain untested. Exploratory DOM facts/screenshots are available, but no matched Spoonfed layout pairs have been scored.

## Capture plan

First verify a complete demo/test-order lifecycle, including customer access to the resulting order and modification/cancellation controls. Use a separate test identity if registration is required; ezCater credentials are not authorized for reuse on Spoonfed. Do not create a paid or fulfilled catering order. If demo access requires email verification or vendor provisioning, record the actual prerequisite instead of repeatedly retrying navigation.

| Pair | Required reference state |
| --- | --- |
| menu | Available catering menu after selecting the demo location/date |
| draft | Event/delivery configuration and food selection before commitment |
| quote | Configured itemized total and confirmation review; record any provisional pricing |
| orders | Customer list containing the test order |
| detail | Confirmed test-order contents, status and totals |
| amendment | Review of a proposed modification to that order |
| cancellation | Customer cancellation confirmation before submission |

After confirming access, adapt the candidate GUI to the observed structure and capture both sides in corresponding states at 1280 × 900 using unchanged FACTS v9. Record URLs, timestamps, browser versions, screenshots and state differences. Missing workflow screens stay unscored; product documentation and landing pages cannot replace them. Re-run layout scoring and relevant GUI checks, then regenerate package verification evidence for the changed App.

Previously observed ezCater service facts remain separately attributed supplementary sources. New Spoonfed facts require their own live observation dates and provenance; changing the reference does not relabel old data.
