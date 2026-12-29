# Phase 9.9 · Birley submission evidence

29 December 2026 · [Review request](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/290#issuecomment-8058196932) · [Prior audit](phase-9-8-review.md)

## Scope and data

The [implementation README](../../../apps/tableplan/README.md#revised-scope) records the store, currency, London dates, licensed materials and four additional address and profile tools. The [dataset](../../../apps/tableplan/contribution/dataset.json) identifies the active sources and separates archived sources. The original approval remains at `67acb39`. The live PR description and submission record require a separate publication step.

The [current check](../../../apps/tableplan/evidence/data/real-data-report.md) reproduced byte for byte. The menu count advisory remains. All 170 images passed integrity checks. The [history](history.json) and [36 export results](booking.json) also reproduced exactly, covering 12 accounts, 96 orders and 24 months. Merchant data represent the observed catalogue. Historical prices, order activity and delivery events are simulated.

## Local runtime checks

The [final visual pass](visual-review.md) corrected two mobile card sequences. The refreshed App package digest for all three reports is `0348af1767e97f7791b249e59b974cd18f518a0f327238366306d7a3b655be3c`. The check ran in a disposable local checkout of main `43bb3f3ab2cf2c48863205ce97470c325d1ab6ca` with the proposed App, review evidence and approved proposal. The selector returned only TablePlan. The independently extracted base runtime used the same candidate directory. The [older report](legacy-base-verifier.json) covers the former USD package.

| Validator | Node | Checks |
| --- | --- | --- |
| [Candidate](public-verifier.json) | 22.16.0 | 51 passed |
| [Candidate](node18-verifier.json) | 18.20.8 | 51 passed |
| [Independent main](base-verifier.json) | 22.16.0 | 51 passed |

From a checkout with the proposed changes committed on the base, use the appropriate Node version for each candidate invocation. Extract the independent runtime from the base commit. Preserve the generated reports outside the App directory.

```sh
base=43bb3f3ab2cf2c48863205ce97470c325d1ab6ca
out=$(mktemp -d)
node runtime/ci/select-apps.cjs . "$base"
node runtime/ci/verify-submissions.cjs . "$out/candidate" "$base"
git archive "$base" runtime | tar -xf - -C "$out"
node "$out/runtime/ci/verify-submissions.cjs" . "$out/base" "$base"
```

[60 App tests](tests.tap) and [eight scenarios with 68 steps](scenarios.json) passed. Business schemas and receiver contracts matched. Recheck hosted jobs and register the exact published head after pushing. The package digest identifies App bytes and does not identify a remote commit.

## Customer workflows

- [Birley Agent trials](birley-trials/README.md) record the model actions, failed calls and final MCP reads. The older USD trials are archived separately.
- [GUI evidence](../../../apps/tableplan/evidence/layout/birley/README.md) includes 42 paired states and nine local states. The [acceptance record](acceptance.md#phase-99-transaction-results) explains the two error paths, the amendment and cancellation outcomes, and 16 price measurements. Both real-browser runs used local state.
- A repeat capture exposed a blank band in a phone menu despite valid image dimensions. The capture now waits for two matching frames. The offline gallery check rejected the affected file at 900 px and passed all 51 final states.
- Original order-dependent pages remain unavailable on the empty account. The gallery retains local substitutes with explicit N/A labels. No merchant transaction was performed. Human visual review and agreement on alternatives remain pending.
