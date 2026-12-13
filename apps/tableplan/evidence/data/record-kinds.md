# TablePlan data coverage for Spoonfed

[Visual report](real-data-report.html) · [Checker output](real-data-report.md) · [Monthly ledger](monthly.csv) · [Seed readback](../../../../docs/review/tableplan-implementation/history.json)

On 13 December 2026 UTC an anonymous Chromium session captured 15 states of the [public demo](https://api.getspoonfed.com/1329/chco-demo-site/). The two delivery sites each showed six categories for 15 December at noon. Across the twelve menu pages, two scheduling pages and one provisional basket, 223 observations were retained. All seven public kinds have **one observed month**. The 24-month window applies to the simulation.

## Record inventory

Counts use America/New_York from 2025-01-01 through 2026-12-31. Columns R, M, F and S mean real, mixed, filled and synthetic. Public rows use observation time. The final column gives the source or reason for simulation. Local counts refer only to collected observations.

| Kind | Public | Time sensitive | Local | Seed | R | M | F | S | Basis |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| menus | yes | no | 14 | 14 | 14 | 0 | 0 | 0 | All categories |
| items | yes | no | 124 | 124 | 124 | 0 | 0 | 0 | Components and individual products |
| prices | yes | yes | 44 | 44 | 44 | 0 | 0 | 0 | Published GBP pence |
| portions | yes | no | 10 | 10 | 10 | 0 | 0 | 0 | Guest minima and explicit choice counts |
| dietary | yes | no | 28 | 28 | 28 | 0 | 0 | 0 | Item badges or allergen lists |
| windows | yes | yes | 2 | 2 | 2 | 0 | 0 | 0 | Home page delivery controls |
| charges | yes | yes | 1 | 1 | 1 | 0 | 0 | 0 | Lunch basket |
| scenario_offers | public basis | yes | — | 97 | 0 | 2 | 95 | 0 | Reconstructed revisions of six adapted packages |
| scenario_terms | simulated public terms | yes | — | 96 | 0 | 0 | 0 | 96 | Fictional service area, capacity, deadlines, tax and fees |
| booking_windows | simulated public terms | yes | — | 108 | 0 | 0 | 0 | 108 | Nine future slots per isolated account at the full export clock |
| occasions | no | — | — | 96 | 0 | 0 | 0 | 96 | Customer events |
| candidates | no | — | — | 123 | 0 | 0 | 0 | 123 | Private alternatives |
| draft_revisions | no | — | — | 123 | 0 | 0 | 0 | 123 | Private edits |
| quotes | no | — | — | 123 | 0 | 0 | 0 | 123 | Customer-specific pricing |
| orders | no | — | — | 96 | 0 | 0 | 0 | 96 | Private bookings |
| revisions | no | — | — | 123 | 0 | 0 | 0 | 123 | Booking commitments |
| selection_lines | no | — | — | 363 | 0 | 0 | 0 | 363 | Simulated quantities per committed revision |
| disclosures | no | — | — | 123 | 0 | 0 | 0 | 123 | Merchant communications |
| fulfillment | no | — | — | 263 | 0 | 0 | 0 | 263 | Order status changes |
| cancellations | no | — | — | 16 | 0 | 0 | 0 | 16 | Customer cancellations |
| invoices | no | — | — | 80 | 0 | 0 | 0 | 80 | Private billing |
| notices | no | — | — | 368 | 0 | 0 | 0 | 368 | Account messages |

The skill report counts the seven observation arrays and six top-level private arrays. Its December 100% shares cover only the observations. [Monthly counts](monthly.csv) also include simulated terms, reconstructed offers and nested events, with zero counts and N/A for empty months. Terms have 0% real coverage throughout. Two December offer revisions follow capture and are mixed. The 108 simulated service offers are counted by publication date in the ledger. Their January service dates do not add historical activity to the MCP report. Entity and revision counts overlap. The MCP report counts dated events and observations, grouping reconstructed events under simulation.

## Selection and provenance

[Source registry](../../contribution/dataset.json) maps source IDs to URLs. [Capture index](captures.json) distinguishes site and basket states sharing a URL by HTML digest and UTC time. [Manifest](real-data.json) lists per-kind dates, sources, months, page counts, byte sizes, sorted file-list hashes and the identifier scan. The 15 HTML files total 2,278,523 bytes. Several kinds share pages. Raw captures stay local. No customer data, product photos or marketing descriptions are shipped in the seeds.

The six category URLs end in `menus/?c=10681` through `10686` in breakfast, lunch, bowls, snacks, finger food and drinks order. Each site had five per-person menus and two individually priced groups. Counting page headings and distinct product names within each menu independently of the parser gives [14 groups and 124 entries](product-counts.json). Repeated Includes markup counts once. The two site catalogues match, with 57 distinct normalized item names overall. Each category has only two or four groups across the sites, below the advisory five. No extra menus were generated to increase these counts.

Each of the twelve [history seeds](../../fixtures/history/manifest.json) carries one site/category under `data.observations`, available through `catalog.get`. Lunch also carries the site's time selector and, for the second site, the basket result. The combined set covers the query once. These files partition the observations for counting. For an actual task, `scripts/select-history.cjs` joins every observation strictly before the first-session clock to one account's private records. The 12 full-window exports each return all 223 observations. [Readback evidence](../../../../docs/review/tableplan-implementation/history.json) records the two loads separately per customer. Maximum request sizes were 106,572 bytes for a partition and 139,712 bytes for the full export. The repeat copies contribute no additional public records. The December 2 Lunch facts in the separate minimal smoke fixture and historical ezCater material contribute zero rows. The full seed clock is 2027-01-01 05:00 UTC. Earlier exports withhold observations at or after the cutoff.

[Labels](labels.json) identify the six mixed package templates by ID. They use menus 1, 2, 3, 4, 6 and 3 respectively, with a separate vegetable wrap configuration because the demo published five per-person menus. The simulation uses rounded USD cents at an illustrative 1.25 USD per GBP, occasional 50-cent increases and simulated tray options. Item lists simplify choices. No historical FX rates or dietary guarantees are implied. [Account labels](account-labels.json) disambiguate reused IDs and date each revision. Of 97 versions, 95 predate capture and are filled from those templates. Neither the six templates nor their copies add to the observed count.

## Executable coverage

[Business audit](business-coverage.json) links each USD template to a menu, price, portion and item IDs. The script checks every version against the published minimum and price plus the simulated exchange rate and revisions. It checks each committed choice against the package snapshot and each disclosure against its corresponding commitment. The first site supplies the package definitions because the second site's menu matches. The two lunch variants share a basis.

Of 123 commitment versions, 104 have item selections and 19 use a fixed menu. The 363 choice lines represent 6,442 simulated portions across versions, including amended or cancelled commitments. Neither figure counts distinct meals delivered. Only item identity and the published group or choice count come from the site. The rule of one unit per guest for each breakfast or sandwich group and the allocation of quantities to individual dishes are simulated. The published three- and four-item rules apply to bowls and finger food. A fixed dish never receives a fabricated selection line.

The 97 adapted offer revisions and 96 simulated historical service terms have no observed historical counterparts. The separate interactive run uses eight whole-hour start times from the observed picker. Windows are mapped to New York time with simulated duration and capacity. No general delivery rate or cutoff was inferred from the provisional basket.

## Task exports

[Booking checks](../../../../docs/review/tableplan-implementation/booking.json) cover all twelve accounts at three session clocks. Each account has eight initial orders, one per quarter. Keyed draws vary menu preferences, repeat visits, preparation, delivery times, party sizes, fees, edits, delays and cancellations. Across initial orders each account uses 4–6 packages, both preparation options and 6–8 party sizes. The fixed quarterly cadence and four bookings per month across accounts are simulation constraints. They do not estimate customer demand.

## Limits and sample interpretation

- The current checker selected [tea with pastries](examples/items-55.png), [a sparkling drink](examples/items-62.png) and [a raspberry financier](examples/items-99.png). Brand names are masked. The generic drink name comes from the normalization map. The earlier examples below remain supplementary.

- Wayback availability queries for all six category URLs around 2026-01-01 returned empty snapshot maps. A wildcard index request timed out. No archived version was recovered. Earlier months, including November 2026, have no observed records. December 13 is the anchor. Later December dates were still in the future at capture.
- Each site offered 32 displayed times from 09:00 to 16:45. The picker establishes neither capacity nor guaranteed availability. No explicit lead-time policy was found. The five-person £42.50 lunch basket showed £0 charges and £0 tax before checkout. This single observation cannot establish a general delivery fee.
- Badges and allergen lists are transcribed where present. Missing fields are unknown. [Juice](examples/dietary-19.png) shows VE in summary text and Vegetarian on the item control. The record uses the latter. [Chicken](examples/items-25.png) is behind the sticky action bar in the screenshot. The saved DOM supplies its name. [Drinks](examples/items-54.png) masks the supplier. Each pair uses a browser crop and a text extract from the same hash-checked HTML alongside the seed.
- No real customer orders, completed deliveries or issued invoices were collected. The [GUI validation](../layout/spoonfed/README.md) loads the combined observations in a separate disposable account. Its transactions are excluded from these counts.

## Reproduction

Use Node 22 and Python 3.10+ from the repository root. Use the upstream env-real-data scripts at `ee1be4bf7f991443a531f49180a6b27f900ba746` as SKILL. Run the following with the committed files.

```sh
node apps/tableplan/scripts/verify-history.cjs /tmp/tableplan-history.json
python3 "$SKILL/scripts/check_real_data.py" --app apps/tableplan --json /tmp/tableplan-check.json --html /tmp/tableplan-report.html
```

For local regeneration, RAW holds rendered HTML, matching PNG and JSON sidecars with at, url and text for each capture key. Use Beautiful Soup 4 and Playwright. Review crops whenever the sample or viewport changes.

```sh
python3 apps/tableplan/scripts/collect-menu.py "$RAW"
node apps/tableplan/scripts/generate-history.cjs
python3 apps/tableplan/scripts/data-report.py
python3 "$SKILL/scripts/collect_stats.py" --app apps/tableplan --raw "$RAW" --parsed "$RAW/parsed.jsonl" --write
python3 "$SKILL/scripts/check_real_data.py" --app apps/tableplan --json /tmp/tableplan-check.json
node apps/tableplan/scripts/data-examples.cjs "$RAW" /tmp/tableplan-check.json
python3 "$SKILL/scripts/check_real_data.py" --app apps/tableplan --html apps/tableplan/evidence/data/real-data-report.html > apps/tableplan/evidence/data/real-data-report.md
```
