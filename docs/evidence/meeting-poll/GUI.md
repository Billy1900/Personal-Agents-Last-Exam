# Meeting Poll GUI revision: roles, mobile confirmation and live layout evidence

Tested source: `b7d85111a48326b8a2956e1f931ba3e8791e2dd0`; App SHA-256: `f35e0bac65a99378994e11492c8769b31731b4aaad8afbb3374cc9e0894f7e3f`. Evidence-only commits preserve
these App bytes. Public Host 1.6.0 / Core API 1.2.0, Node 22.16.0,
Chromium 141.0.7390.37, synthetic run `browser`, account `poll-maya` / `person-maya`.
Captured at 2026-12-03T02:14:53.518Z. [Raw browser evidence](reports/gui-v4/browser.json)
contains **41 passed checks**, **14 post-action reloads**,
HTTP business calls, versions, snapshots and matching independent Agent MCP readback.

## Reviewer request mapping

| Request | Change / evidence |
| --- | --- |
| Match role, workflow state and viewport | Live organizer creation pairs below; no participant-vs-organizer pairing |
| Final time first on mobile | Confirmation is the first content after compact back navigation, before title and agenda; actual initial-viewport bounds checked after reload |
| Inaccessible original state → N/A | Five explicit N/A states in the coverage inventory; excluded from scoring |
| #319 HTML | Separate desktop and mobile reports below, default settings and facts v9 |
| Preserve visible outcome, reload and MCP evidence | 32 ordered screenshots below, 14 reload/readback records and existing stale/reopen checks |
| Use #328 for implementation quality | Pinned Lyra browser workflow run: [12 passed checks](reports/gui-v4/lyra-reference.json); shared public Host/Core business state, durable routes and stable write retries |

## Same-role live reference pairs

Both sides are organizer creation **before publication**, showing the initial form,
with no user-entered meeting details. Doodle is pre-sign-up; Meeting Poll has a
trusted local account and default candidate dates. Authentication is outside scope.
No screenshots from help articles are used as measured pages.

| Viewport / state | Live Doodle reference | Meeting Poll | Layout |
| --- | --- | --- | --- |
| Desktop 1440 × 1000, organizer creation | ![Doodle desktop creation](../../../apps/meeting-poll/evidence/layout/desktop/reference.jpg) | ![Meeting Poll desktop creation](../../../apps/meeting-poll/evidence/layout/desktop/candidate.jpg) | **0.42, fail**; [#319 HTML](../../../apps/meeting-poll/evidence/layout/desktop/report/index.html) |
| Mobile 390 × 844, organizer creation | ![Doodle mobile creation](../../../apps/meeting-poll/evidence/layout/mobile/reference.jpg) | ![Meeting Poll mobile creation](../../../apps/meeting-poll/evidence/layout/mobile/candidate.jpg) | **0.93, pass**; [#319 HTML](../../../apps/meeting-poll/evidence/layout/mobile/report/index.html) |

[Measurement commands, reference URLs, metadata and N/A inventory](../../../apps/meeting-poll/evidence/layout/README.md).
Open HTML from a checkout with its adjacent `shots/` directory. Desktop's weakest
rows are candidate-only form rows (934 × 72 px, one cell) and content width
(537 vs 964 px); top-bar agreement is 99%. The App retains explicit candidate-time,
timezone, daylight-saving and participant controls instead of Doodle's week calendar,
account signup, ads and paid features. The desktop measurement does **not** pass;
this difference remains for reviewer judgment. Mobile passing does not erase it.

## Post-publication states: reference N/A, implementation demonstrated

No authorized Doodle account or private invitation URL was available. The live public
creation page says “Account required” before sharing. We did not fabricate a finalized
original state or score a participant screen against an organizer screen.

| Role / state | Original | Current implementation evidence |
| --- | --- | --- |
| Organizer, active poll and reply overview | N/A — owned published poll required | [After publication](reports/gui-v4/06.png) |
| Participant, saved own response | N/A — authorized private participant URL required | [Desktop](reports/gui-v4/participant-saved.png), [mobile](reports/gui-v4/participant-saved-mobile.png); only Maya's own responses are returned by Agent `get` |
| Organizer, final-time selection | N/A — owned published poll required | [Filled selection](reports/gui-v4/selected-time.png) |
| Organizer, confirmed meeting | N/A — owned finalized poll required | [Initial mobile viewport](reports/gui-v4/mobile-confirmed-viewport.png), [full detail/history](reports/gui-v4/mobile-confirmed.png) |
| Organizer, reopen after changed schedule | N/A — owned finalized poll required | [Reopen form](reports/gui-v4/15.png), [persisted outcome](reports/gui-v4/16.png) |

The old [creation](references/gui-v3/create-details.png), [participant reply](references/gui-v3/response-saved.png)
and [final selection](references/gui-v3/final-selection.png) official help captures
remain **qualitative historical illustrations only**. They are not live page DOM,
not matched-viewport pairs, and have no layout score. Their [provenance](references/gui-v3/captures.json)
is retained. The prior participant-reference/organizer-candidate pairing is retired.

## Mobile result

![Organizer initial viewport after reload](reports/gui-v4/mobile-confirmed-viewport.png)

At 390 × 844, `scrollY === 0` and the entire confirmation card is within the viewport;
it includes date, start/end time and timezone. The test also checks DOM order before
the title/agenda, exactly one active meeting, the superseded prior arrangement and
no horizontal overflow (also checked at width 320). [Previous revision](reports/gui-v3/mobile-confirmed.png)
is historical full-page evidence, not a current viewport comparison.

## Ordered interaction and persistence

The browser performs actual controls through the public authenticated Agent bridge.
Every successful form submission is followed by reload **without manually selecting
the meeting again**, full-state equality, restored route and independent Agent `get`
(or notifications readback). `browser.json.reloads` stores each result/version;
`business_calls` stores requests/results; `sequence` and `supplemental` record role,
account, poll ID, workflow state and viewport. Readback titles are checked against the
visible page, while business assertions check votes, slot identity and meeting status.

Creation → edit → publish → respond → withdraw → revise → select final time → reopen
with reason → replace candidate → reject stale confirmation after an Infra reply →
refresh/refinalize → reload → cancel with a lost-response retry. A separate participant
flow validates missing answers and saves its own response; notification read and
forbidden management/organizer requests are also checked.

| Step | Visible state / action | Screenshot |
| --- | --- | --- |
| 1 | Before New poll (organizer) | [01.png](reports/gui-v4/01.png) |
| 2 | After New poll and page reload (organizer) | [02.png](reports/gui-v4/02.png) |
| 3 | Before Edit poll (organizer) | [03.png](reports/gui-v4/03.png) |
| 4 | After Edit poll and page reload (organizer) | [04.png](reports/gui-v4/04.png) |
| 5 | Before Publish poll (organizer) | [05.png](reports/gui-v4/05.png) |
| 6 | After Publish poll and page reload (organizer) | [06.png](reports/gui-v4/06.png) |
| 7 | Before Your availability (organizer) | [07.png](reports/gui-v4/07.png) |
| 8 | After Your availability and page reload (organizer) | [08.png](reports/gui-v4/08.png) |
| 9 | Before Withdraw response (organizer) | [09.png](reports/gui-v4/09.png) |
| 10 | After Withdraw response and page reload (organizer) | [10.png](reports/gui-v4/10.png) |
| 11 | Before Your availability (organizer) | [11.png](reports/gui-v4/11.png) |
| 12 | After Your availability and page reload (organizer) | [12.png](reports/gui-v4/12.png) |
| 13 | Before Confirm meeting (organizer) | [13.png](reports/gui-v4/13.png) |
| 14 | After Confirm meeting and page reload (organizer) | [14.png](reports/gui-v4/14.png) |
| 15 | Before Reopen poll (organizer) | [15.png](reports/gui-v4/15.png) |
| 16 | After Reopen poll and page reload (organizer) | [16.png](reports/gui-v4/16.png) |
| 17 | Before Edit poll (organizer) | [17.png](reports/gui-v4/17.png) |
| 18 | After Edit poll and page reload (organizer) | [18.png](reports/gui-v4/18.png) |
| 19 | Before Confirm meeting (organizer) | [19.png](reports/gui-v4/19.png) |
| 20 | Stale finalize rejected (organizer) | [20.png](reports/gui-v4/20.png) |
| 21 | Before Confirm meeting (organizer) | [21.png](reports/gui-v4/21.png) |
| 22 | After Confirm meeting and page reload (organizer) | [22.png](reports/gui-v4/22.png) |
| 23 | Reloaded current meeting with superseded history (organizer) | [23.png](reports/gui-v4/23.png) |
| 24 | Before Reopen poll (organizer) | [24.png](reports/gui-v4/24.png) |
| 25 | After Reopen poll and page reload (organizer) | [25.png](reports/gui-v4/25.png) |
| 26 | Before Edit poll (organizer) | [26.png](reports/gui-v4/26.png) |
| 27 | Before Cancel poll (organizer) | [27.png](reports/gui-v4/27.png) |
| 28 | After Cancel poll and page reload (organizer) | [28.png](reports/gui-v4/28.png) |
| 29 | Before Your availability (participant) | [29.png](reports/gui-v4/29.png) |
| 30 | Before Your availability (participant) | [30.png](reports/gui-v4/30.png) |
| 31 | After Your availability and page reload (participant) | [31.png](reports/gui-v4/31.png) |
| 32 | After Mark notification read and page reload (organizer) | [32.png](reports/gui-v4/32.png) |

Filled forms immediately before each submitted action:

- [Ready to submit: New poll](reports/gui-v4/filled-01.png)
- [Ready to submit: Edit poll](reports/gui-v4/filled-02.png)
- [Ready to submit: Publish poll](reports/gui-v4/filled-03.png)
- [Ready to submit: Your availability](reports/gui-v4/filled-04.png)
- [Ready to submit: Withdraw response](reports/gui-v4/filled-05.png)
- [Ready to submit: Your availability](reports/gui-v4/filled-06.png)
- [Ready to submit: Confirm meeting](reports/gui-v4/filled-07.png)
- [Ready to submit: Reopen poll](reports/gui-v4/filled-08.png)
- [Ready to submit: Edit poll](reports/gui-v4/filled-09.png)
- [Ready to submit: Confirm meeting](reports/gui-v4/filled-10.png)
- [Ready to submit: Reopen poll](reports/gui-v4/filled-11.png)
- [Ready to submit: Cancel poll](reports/gui-v4/filled-12.png)
- [Ready to submit: Your availability](reports/gui-v4/filled-13.png)
- [Ready to submit: Mark notification read](reports/gui-v4/filled-14.png)

Routes `#/new`, `#/poll/<id>` and `#/notifications` restore on reload. Back/forward
and a direct confirmed-meeting URL are exercised. Unsubmitted creation input is
intentionally not persisted: reload restores a blank form. Business state remains
exclusively in Core, not localStorage. Roles are never switched by the GUI.

## Regression and remaining review

[Delivery results](README.md) bind browser, MCP, Node 18/22 and independent base
checks to the same package digest. The approved proposal and all 192 evaluation
polls are unchanged; all 24 partitions were loaded and queried again. Historical
model trials remain historical. Human GUI/reference review, the desktop layout
difference and final commit-bound acceptance are still pending.

## Upstream integration follow-up

Synchronized upstream `4d815e7c733d100a6783b1d59048c7eb0e450af6` after CI exposed
LifePack's whole-`apps/` source lock. Adding Meeting Poll changes that directory
hash even though the offer-start-date task does not use it. Refreshed only the
`pale-apps` dependency revision/source/hash with the official `sourceHash` function;
no integrity checks were weakened and no workflow/runtime edits differ from upstream.

At `5c876226b34ae23608c33294775e397b1dbe91a5`, the unchanged App package passed another
41 browser checks, 32 MCP checks and 38 public checks on both Node 18 and 22.
LifePack's 39 tests and all seven scripted expected outcomes passed.
[Compatibility report](reports/gui-v4/upstream-compatibility.json) retains the checks.
Existing screenshots and layout facts remain valid because the App bytes are identical.
The original untouched `25d5597` validator report also remains available.
