# Spoonfed live workflow exploration

Observed on 2026-12-02 in Chromium 141.0.7390.37 / Playwright 1.56.1, at 1280 × 900 CSS pixels. This is a real-browser workflow test, not a completed seven-pair layout comparison. See [checks.json](checks.json).

## Results

- Selected Campus 1 and 2026-12-09 at 12:00, then reached the Lunch menu.
- Configured ten Gourmet Sandwich Lunch meals with ten ham sandwiches and ten mineral waters. The site accepted both selection counters at 10/10.
- Added the selection to the anonymous basket: GBP 85 subtotal and total, zero displayed charge/tax.
- Returned from registration to the menu and verified the basket persisted.
- Edited the basket to twelve meals: GBP 102, retained after reloading the page. This is a pre-order basket edit, **not** an amendment of a confirmed order.
- Created a separate demo account with explicit owner permission and a newly generated password. Registration required a telephone field; a fictional test number was used. The account signed in automatically without email verification. No account email, password or session state is included here.
- Reached authenticated checkout, filled a clearly labelled test event and fictional delivery details, and captured the GBP 102 review with On Account selected and marketing opt-in off.
- Confirm has **not** been clicked. Automatic approval rejected submitting the order because of possible external fulfillment/accounting effects; explicit order-submission and amendment/cancellation authorization was requested. Populated orders, confirmed detail, amendment and cancellation are therefore still untested.

## Evidence

| File | Actual state |
| --- | --- |
| [menu.png](menu.png), `menu.json` | Lunch package expanded, before quantities are configured |
| [draft.png](draft.png), `draft.json` | Ten-person menu configuration with both counters satisfied |
| [quote.png](quote.png), `quote.json` | Anonymous basket drawer with GBP 85; provisional pre-checkout total |
| [basket-edited.png](basket-edited.png) | Twelve-person GBP 102 basket after reload |
| [checkout-auth.png](checkout-auth.png) | Authentication prerequisite, before account creation |
| [register.png](register.png) | Empty registration form; no submitted account information |
| [checkout-review.png](checkout-review.png), `checkout-review.json` | Authenticated checkout, test details, GBP 102, before Confirm |

JSON geometry uses the repository's unchanged FACTS v9. Screenshots were inspected for private data. All shown contact/delivery information on the filled checkout is fictional test data; the footer contact is the demo site's public contact. No raw MHTML or cookies are included. These exploratory screenshots are full-page captures; they are not automatically promoted to matched/scored reference pairs. Sticky controls and drawer overlays remain as the site rendered them.

## Replay notes

Start at <https://api.getspoonfed.com/1329/chco-demo-site/>. Select Campus 1, use the visible datepicker, wait for the available times to refresh, select 12:00 and click Continue. The exact December 9 date will need replacement once it is in the past. Open Lunch and wait for its item configuration to finish loading.

The datepicker's day anchors have `role="button"`, not link. Selecting a date asynchronously resets the time selection. Quantity `fill()` alone did not update the selected counters in this session; using the visible plus/minus controls did. Confirm both counters before Add to Order. The basket-update toast is transient; the persistent header basket control opens the same basket drawer. These are interaction findings, not evidence of access blocking.

For basket editing, use the item's “Take me to Gourmet Sandwich Lunch” edit control, update the meal/sandwich/drink counts, Save Changes and reload before verifying the total. Do not publish its private cart-item query identifier. Checkout requires Login/Register. Registration's custom terms checkbox responded to keyboard Space when a direct check click did not retain its state.

The complete confirmed-order lifecycle and candidate GUI adaptation remain outstanding. No payment card was entered and no actual payment was made.
