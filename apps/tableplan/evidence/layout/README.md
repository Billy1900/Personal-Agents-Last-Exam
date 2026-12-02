# TablePlan / ezCater layout evidence

**Result: INCOMPLETE.** All seven requested workflow pairs are retained. None has a valid measured reference page because the live ezCater entry point returned HTTP 403 and a Cloudflare verification screen from this host. No numeric score or pass is claimed, and these failures are not converted to N/A.

Candidate measurements use the unmodified `FACTS` version 9 function from the repository's `gui-layout-compare` skill, evaluated on the actual browser states in `tests/browser.cjs`. Each JPEG shows the measured state at the same 1280 × 900 viewport, capped at the skill's first 2400 pixels. All pages come from the real shared Web Host and Agent MCP state, not static mockups.

## Reproduce

```sh
node apps/tableplan/tests/browser.cjs
# Copy candidate.json and its seven referenced JPEGs from .artifacts/tableplan/.
node apps/tableplan/scripts/capture-reference.cjs
python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  apps/tableplan/evidence/layout/reference.json \
  apps/tableplan/evidence/layout/candidate.json \
  --title 'TablePlan and ezCater — reference access incomplete' \
  > apps/tableplan/evidence/layout/layout-compare.txt
```

Open `report/index.html` from a checkout. `reference-access.json` and `reference-access.png` document the access result, not the original product's layout. The URL in each failed reference entry is the navigation starting point; the target workflow was never reached. An accessible homepage alone would not be a valid replacement for these targets.

## Capture environment

- Candidate base commit: `1fae563`, with the follow-up changes in this PR; final package SHA-256 is recorded by the public verifier report outside the App package.
- Host: shared public runtime 1.6.0 / Core 1.2.0, inherited from PR head `e30d128`.
- Browser: Playwright 1.56.1 / Chromium 141.0.7390.37 on Linux, Node 22.16.0.
- Viewport: 1280 × 900, scale factor 1. Candidate waits for real workflow controls, completed state refresh and `document.fonts.ready`; reference settles for 1200 ms after DOM content load.
- Candidate: synthetic run `browser-tableplan`, account `tableplan-maya`; loopback URLs in facts contain no access token or user credentials.
- Reference: https://www.ezcater.com/ ; actual attempt time is in `reference-access.json`.

| Pair | Implemented state | Reference target / result |
| --- | --- | --- |
| menu | Six package options and service window | Caterer menu; entry blocked |
| draft | Gathering configuration dialog | Quantity/delivery configuration; entry blocked |
| quote | Two independent quoted alternatives | Order review/pricing; entry blocked |
| orders | Persisted customer order list | Customer orders; entry blocked |
| detail | Confirmed order and disclosure history | Order details/status; entry blocked |
| amendment | New quote with old/new total | Change review; entry blocked |
| cancellation | Explicit cancellation confirmation | Cancellation confirmation; entry blocked |

TablePlan deliberately uses one fictional caterer, one package per group, private alternatives and guaranteed quote acceptance. These scope differences are not claimed as measured layout agreement. Source access is required before making layout changes based on evidence or evaluating the average ≥0.5 target. Genuine purchase/sign-in restrictions may be documented as N/A only when established for the actual workflow, not inferred from this network challenge.

No reference MHTML is committed. The separately captured help article is a source-fact reference only, never a substitute workflow page. Candidate screenshots contain synthetic data and were checked for access tokens and personal information.

## Accessible desktop handoff

[Capture instructions and helper](AUTHORIZED-CAPTURE.md) support a normal authorized desktop session. The server direct-menu retry also returned 403; the operator reports desktop access but no existing orders. No additional workflow measurements or scores are claimed.
