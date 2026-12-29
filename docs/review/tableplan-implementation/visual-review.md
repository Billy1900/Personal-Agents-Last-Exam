# Birley visual review

[Paired images and per-page notes](../../../apps/tableplan/evidence/layout/birley/README.md) · [Capture dimensions](../../../apps/tableplan/evidence/layout/birley/frames.json) · [Original visits](birley-walkthrough.md) · [Browser results](../../../apps/tableplan/evidence/layout/birley/flow.json)

I reviewed the 29 desktop and 13 phone pairs side by side, then checked the nine local states in sequence. This pass used saved merchant images and a fresh local Chromium run. It did not place a merchant order. The counts describe coverage. They do not establish visual equivalence.

| Surface | What matched | What still differs |
| --- | --- | --- |
| Delivery and navigation | Orange header, centred postcode panel, date/time selection, blocked postcode and unavailable Saturday | TablePlan opens a bound customer account, explains unavailable dates and omits live support links and platform footer marks. Use 2 January for the in-range weekend check. The 9 January example also falls outside the local fixture. |
| Categories and menu | Five breakfast and seven lunchtime category cards, four desktop columns, a single phone column, published thumbnails, counters and dietary information | The extra All menus control, wider phone picker, delivery summary and local line wrapping change spacing. The desktop Lunch Bundles descriptions occupy less height. |
| Mobile menu order | The final replay places fresh fruit before individual cakes, and Salad Sharer before Sandwich Platter. Desktop columns are unchanged. | Earlier mobile captures stacked entire desktop columns. The browser test now checks the visible order against both merchant captures. |
| Sandwiches and bundles | Batch quantities, item disclosures, required salad selection, fixed contents and GBP amounts | Local bundle quantity starts at one. Details opens independently of selection. The sticky action can overlap a row in a full-page image. |
| Basket | The drawer opens directly, separates repeated additions and keeps totals near the bottom. £35.02 and £41.52 appear on both devices. | Local steppers, Remove, Clear basket and an explicit shortfall differ from the merchant icons and minimum label. The merchant two-line capture includes a transient toast. |
| Checkout and address forms | Six sandwiches at £39, no saved address, form and summary columns on desktop, stacked on phones. Four inner forms have matched widths. | The original banner is blank in these captures. The phone source extends to 405 px at a 390 px viewport. Local address lines are labelled individually, country is fixed, the delivery postcode is locked, and Cancel is explicit. |
| Profile and orders | Profile fields, empty orders and filter controls have authenticated references. | Personal fields are masked. TablePlan omits password management and adds private drafts, quote and notice navigation, an explicit empty state and status filtering. |

## Local evidence for review

Two validation failures show how a missing salad and an excessive quantity are handled. The seven other states cover saved-address checkout, quote, order detail, change review, confirmed amendment, cancellation confirmation and cancellation result. The original account had no orders and no merchant address was saved. Local screenshots and receipts document the £39 → £45.50 → £0 due sequence. The agent, browser and historical invoice checks exercise separate simulated flows.

Delivery, invoices and populated order screens have no original transaction captures. Attachments have no verified Birley counterpart. The [GUI guide](../../gui-standard.md#3-evaluate-the-gui-against-the-original-platform) also requests structural measurements. The current gallery supports visual inspection only. Reviewer agreement on the local alternatives and whether additional diagnostics are required remains open.
