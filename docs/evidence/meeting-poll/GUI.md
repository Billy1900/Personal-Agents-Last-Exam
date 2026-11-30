# GUI delivery follow-up

Addresses [the reviewer’s three GUI requirements](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/179#issuecomment-7263500495) within the unchanged approved proposal. The interactive GUI remains part of the delivered App.

Tested source: `0f13260d51c41cfe2e1cc6705287de2c3e669f5c`. Exact App SHA-256: `32defad7fc3aa0e2734dcfe8247c88e032858a899ef4a5665d5c11bb3f5f9a6b`. Later evidence-only commits contain identical App bytes. Public Web Host/runtime 1.6.0 (unchanged base `25d559778696dff849bb88fcca03f325185f2599`), Node 22.16.0, Chromium 141.0.7390.37; synthetic run `browser`, account `poll-maya`, Maya Chen. Desktop viewport 1440×1000; mobile 390×844; additional layout check at 320×740. Screenshots are full-page captures unless identified as a reference crop, so image height may exceed viewport height. Capture began at 2026-11-30T01:02:32.989Z.

## Real reference and implementation, side by side

These are actual product screenshots published in Doodle’s official public documentation, compared with actual browser captures of this implementation. The documentation’s own annotations are retained. They are not mockups, generated concepts, or claims of a new signed-in Doodle session. Creation and saved-vote references were captured on November 30, 2026 UTC. Final selection uses the product frame in our November 27 capture: fresh requests for the GIF repeatedly timed out. Reference dates inside the product screenshots are the documentation’s example dates, not claimed current meetings.

We propose these official public product captures as the documented alternative to authenticated reference access, as permitted by the project evidence contract; the reviewer still decides whether that reference coverage is sufficient. Locations and avatars are masked in the new excerpts. [Capture metadata](references/gui-v3/captures.json) records source URLs, original dates/hashes, crop coordinates, redactions, browser and viewport. Original [help-page source captures](references/captures.json) remain available for context. No reference assets are shipped in the runtime GUI.

| Matching workflow/state | Real Doodle reference | Delivered Meeting Poll |
| --- | --- | --- |
| Enter/edit meeting details — [reference URL](https://help.doodle.com/en/articles/9457353-how-do-i-create-a-group-poll) | ![Doodle meeting details](references/gui-v3/create-details.png) | ![Filled meeting details before create](reports/gui-v3/filled-01.png) |
| Choose candidate dates, duration and timezone — same reference URL | ![Doodle candidate times](references/gui-v3/create-times.png) | ![Actual candidate-time controls](reports/gui-v3/create-times.png) |
| Saved yes/if-needed response — [reference URL](https://help.doodle.com/en/articles/9457279-how-do-i-participate-in-a-group-poll) | ![Doodle saved response](references/gui-v3/response-saved.png) | ![Saved availability after reload](reports/gui-v3/08.png) |
| Select one final time before committing — [reference URL](https://help.doodle.com/en/articles/9457342-how-do-i-select-the-final-option-for-my-group-poll) | ![Doodle selected time and Book it](references/gui-v3/final-selection.png) | ![Selected time and reply summary before confirming](reports/gui-v3/filled-10.png) |

The final confirmed outcome is separately visible [after reload](reports/gui-v3/23.png), with exactly one active meeting and the earlier arrangement marked replaced. This image is an implementation result, not a claim that the reference GIF shows the same post-confirmation state.

## Functional parity and short reproduction steps

Start a fresh run using the [GUI startup instructions](../../../apps/meeting-poll/gui/README.md). The automated command is `PALE_REPORT_DIR=.artifacts/meeting-poll node apps/meeting-poll/tests/browser.cjs`. It uses actual controls in the public Web Host. [Test source](../../../apps/meeting-poll/tests/browser.cjs) and [raw report](reports/gui-v3/browser.json) retain the exact actions, public business requests/results, independent Infra snapshots/versions, screenshots and receipts. No management endpoint is exposed to the browser.

| Workflow | Actual control sequence | Confirmation/outcome and persistence |
| --- | --- | --- |
| Create, edit, publish | New poll → enter title/agenda/location → select Maya and Alex → candidate times → Create draft → Edit poll → Save changes → Publish poll → Confirm | [Filled create](reports/gui-v3/filled-01.png), [draft after reload](reports/gui-v3/02.png), [publish confirmation](reports/gui-v3/05.png), [published after reload](reports/gui-v3/06.png). Draft privacy and two participant invitations checked through MCP. |
| Vote, revise, withdraw | Your availability → Yes / If needed → Submit response → Withdraw response → Confirm → Your availability → No / Yes → Submit response | [Filled response](reports/gui-v3/filled-04.png), [saved](reports/gui-v3/08.png), [withdrawn](reports/gui-v3/10.png), [revised](reports/gui-v3/12.png), all after reload. Withdrawal and no remain distinct; missing votes never imply agreement. |
| Final selection | Confirm meeting → choose second time → inspect reply counts → Confirm meeting | [Selected time](reports/gui-v3/filled-07.png) → [confirmed result after reload](reports/gui-v3/14.png). Selected slot and exactly one active meeting checked through MCP. |
| Reopen and change candidates | Reopen poll → enter new deadline and customer-visit conflict → Reopen and notify → Edit poll → remove first candidate → Add candidate time → Save changes | [Reopen form](reports/gui-v3/filled-08.png) → [reopened](reports/gui-v3/16.png) → [revised candidates](reports/gui-v3/18.png). Old meeting becomes superseded; unchanged candidate keeps its vote; replacement has no inherited votes. |
| Concurrent response and recovery | Open Confirm meeting → separate authorized Infra event changes Alex’s reply → submit stale form → Close → Refresh → Confirm meeting again | [Visible stale rejection](reports/gui-v3/20.png) leaves data unchanged. [Fresh choice](reports/gui-v3/filled-10.png) → [confirmed after reload](reports/gui-v3/23.png). `main_acceptance` contains the independent event, receipt and Agent query. |
| Cancel and lost response | Reopen → Cancel poll → enter reason → Confirm; test drops acknowledgement only after server commit → retry unchanged form | [Cancellation form](reports/gui-v3/filled-12.png) → [cancelled after reload](reports/gui-v3/28.png). Retry does not add duplicate notifications. Separate stale-edit case rejects an outdated open editor. |
| Notifications | Notifications → Mark read → confirm | [Reloaded result](reports/gui-v3/30.png); public snapshot proves the read flag persists. Delivery is application-local, not email. |
| Invalid, empty, unauthorized | Design review → Your availability → submit incomplete form; search for an absent title; try a crafted unauthorized finalize request | [Visible validation error](reports/gui-v3/incomplete-response.png), [empty-search recovery](reports/gui-v3/empty-search.png). Backend rejects organizer actions from the participant account and management calls from the browser. |
| Mobile navigation and forms | At 390×844: select meeting → Back to meetings → search/filter; open New poll and Your availability | [Creation](reports/gui-v3/mobile-create.png), [voting](reports/gui-v3/mobile-vote.png), [confirmed result](reports/gui-v3/mobile-confirmed.png). Back returns to the list, cards retain names/status, no document overflow at 390 or 320 pixels. |

All **13 successful demonstrated submissions** are followed by an actual page reload and an equality check against the persisted public Infra data. The report’s `reloads` array records the before/after versions; `business_calls` records the business requests/results without session cookies or CSRF tokens. **34 browser checks passed**, separately from **32 real MCP integration checks**. XSS regression testing still runs with literal hostile text after the clean demonstration, so security coverage does not require test payloads in normal presentation screenshots.

## UI changes

- Primary actions are prominent for draft publication, participant voting and organizer confirmation. Final selection previews yes/if-needed/no/unanswered counts before submission.
- Confirmed time has a dedicated summary and a labelled highlighted availability row. Replaced arrangements are clearly no longer confirmed.
- Readable participant names, lifecycle labels and activity descriptions replace raw action tokens. The demonstration uses a workplace agenda and location. Deadlines use local date/time fields with timezone and explicit DST ambiguity handling.
- Form groups have visible legends, labelled controls, correct checkbox sizing and an always-accessible submit area. Empty/error states explain recovery.
- Mobile navigation wraps; selecting a meeting opens its detail with a Back to meetings button. Availability becomes stacked cards with participant names. The App supplies its own CSSOM stylesheet while preserving the public Host and its CSP.

## Intentional differences from Doodle

We reproduce the approved coordination workflow, not the brand or all Doodle features. Candidate times use explicit local date/time fields rather than Doodle’s calendar grid. Creation saves a draft before publication. Participants are trusted fixed identities; there are no public invitation links, signup or impersonation controls. Other participants act through authorized Infra scenarios. Voting uses explicit yes/if-needed/no selectors; blank remains unanswered, withdrawal is not an all-no response, and the organizer does not automatically vote yes. Other people’s replies are private to the organizer.

Confirmations and invitations go to the App inbox, without real calendar/email delivery. Cancellation retains history rather than deleting the poll. Reopening explicitly invalidates the old confirmation and can replace candidates. No recurring meetings, payments, premium Doodle options, native mobile client or remote authentication are claimed. Human usability review and GUI sign-off remain pending.

## Ordered captures

The following sequence is freshly generated from the source/digest above. Filled forms and mobile/error supplements are listed afterward; the raw report links each image to its observed state.

| Step | Actual action / observed state | Screenshot |
| --- | --- | --- |
| 1 | Before New poll | [View](reports/gui-v3/01.png) |
| 2 | After New poll and page reload | [View](reports/gui-v3/02.png) |
| 3 | Before Edit poll | [View](reports/gui-v3/03.png) |
| 4 | After Edit poll and page reload | [View](reports/gui-v3/04.png) |
| 5 | Before Publish poll | [View](reports/gui-v3/05.png) |
| 6 | After Publish poll and page reload | [View](reports/gui-v3/06.png) |
| 7 | Before Your availability | [View](reports/gui-v3/07.png) |
| 8 | After Your availability and page reload | [View](reports/gui-v3/08.png) |
| 9 | Before Withdraw response | [View](reports/gui-v3/09.png) |
| 10 | After Withdraw response and page reload | [View](reports/gui-v3/10.png) |
| 11 | Before Your availability | [View](reports/gui-v3/11.png) |
| 12 | After Your availability and page reload | [View](reports/gui-v3/12.png) |
| 13 | Before Confirm meeting | [View](reports/gui-v3/13.png) |
| 14 | After Confirm meeting and page reload | [View](reports/gui-v3/14.png) |
| 15 | Before Reopen poll | [View](reports/gui-v3/15.png) |
| 16 | After Reopen poll and page reload | [View](reports/gui-v3/16.png) |
| 17 | Before Edit poll | [View](reports/gui-v3/17.png) |
| 18 | After Edit poll and page reload | [View](reports/gui-v3/18.png) |
| 19 | Before Confirm meeting | [View](reports/gui-v3/19.png) |
| 20 | Stale finalize rejected | [View](reports/gui-v3/20.png) |
| 21 | Before Confirm meeting | [View](reports/gui-v3/21.png) |
| 22 | After Confirm meeting and page reload | [View](reports/gui-v3/22.png) |
| 23 | Reloaded current meeting with superseded history | [View](reports/gui-v3/23.png) |
| 24 | Before Reopen poll | [View](reports/gui-v3/24.png) |
| 25 | After Reopen poll and page reload | [View](reports/gui-v3/25.png) |
| 26 | Before Edit poll | [View](reports/gui-v3/26.png) |
| 27 | Before Cancel poll | [View](reports/gui-v3/27.png) |
| 28 | After Cancel poll and page reload | [View](reports/gui-v3/28.png) |
| 29 | Before Your availability | [View](reports/gui-v3/29.png) |
| 30 | After Mark notification read and page reload | [View](reports/gui-v3/30.png) |

| Supplemental state | Screenshot |
| --- | --- |
| Create: local candidate time controls | [View](reports/gui-v3/create-times.png) |
| Ready to submit: New poll | [View](reports/gui-v3/filled-01.png) |
| Ready to submit: Edit poll | [View](reports/gui-v3/filled-02.png) |
| Ready to submit: Publish poll | [View](reports/gui-v3/filled-03.png) |
| Ready to submit: Your availability | [View](reports/gui-v3/filled-04.png) |
| Ready to submit: Withdraw response | [View](reports/gui-v3/filled-05.png) |
| Ready to submit: Your availability | [View](reports/gui-v3/filled-06.png) |
| selected time | [View](reports/gui-v3/selected-time.png) |
| Ready to submit: Confirm meeting | [View](reports/gui-v3/filled-07.png) |
| Ready to submit: Reopen poll | [View](reports/gui-v3/filled-08.png) |
| Ready to submit: Edit poll | [View](reports/gui-v3/filled-09.png) |
| selected time | [View](reports/gui-v3/selected-time-12.png) |
| Ready to submit: Confirm meeting | [View](reports/gui-v3/filled-10.png) |
| mobile confirmed | [View](reports/gui-v3/mobile-confirmed.png) |
| Ready to submit: Reopen poll | [View](reports/gui-v3/filled-11.png) |
| Ready to submit: Cancel poll | [View](reports/gui-v3/filled-12.png) |
| incomplete response | [View](reports/gui-v3/incomplete-response.png) |
| desktop | [View](reports/gui-v3/desktop.png) |
| Ready to submit: Mark notification read | [View](reports/gui-v3/filled-13.png) |
| mobile | [View](reports/gui-v3/mobile.png) |
| empty search | [View](reports/gui-v3/empty-search.png) |
| mobile create | [View](reports/gui-v3/mobile-create.png) |
| mobile vote | [View](reports/gui-v3/mobile-vote.png) |
