# Real data: tableplan mirroring Spoonfed

Collected sources (dataset.json): spoonfed-demo-lunch-menu-20261202 (2026-12-02), menu-921a0a8dc7 (2026-12-13), menu-72b615fcb3 (2026-12-13), menu-f50e0b9c2a (2026-12-13), menu-3bc77955b9 (2026-12-13), menu-bcedec4de7 (2026-12-13), menu-35264bcff2 (2026-12-13), menu-4d5dce1aee (2026-12-13)

| Record kind | Month | real | mixed | filled | synthetic | Check |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| menus | 2026-12 | 14 | 0 | 0 | 0 | real+mixed 100% |
| prices | 2026-12 | 44 | 0 | 0 | 0 | real+mixed 100% |
| portions | 2026-12 | 10 | 0 | 0 | 0 | real+mixed 100% |
| items | 2026-12 | 124 | 0 | 0 | 0 | real+mixed 100% |
| dietary | 2026-12 | 28 | 0 | 0 | 0 | real+mixed 100% |
| windows | 2026-12 | 2 | 0 | 0 | 0 | real+mixed 100% |
| charges | 2026-12 | 1 | 0 | 0 | 0 | real+mixed 100% |
| occasions | all | 0 | 0 | 0 | 96 | private |
| candidates | all | 0 | 0 | 0 | 128 | private |
| quotes | all | 0 | 0 | 0 | 128 | private |
| orders | all | 0 | 0 | 0 | 96 | private |
| invoices | all | 0 | 0 | 0 | 77 | private |
| notices | all | 0 | 0 | 0 | 351 | private |

## Local collection against the seed

| Record kind | Collected locally | Pages | Raw files | Raw size | Months | In the seed | Seed share |
| --- | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| menus | 14 | 12 | 12 | 2 MB | 2026-12 14 | 14 | 100.0% |
| prices | 44 | 12 | 12 | 2 MB | 2026-12 44 | 44 | 100.0% |
| portions | 10 | 8 | 8 | 1 MB | 2026-12 10 | 10 | 100.0% |
| items | 124 | 12 | 12 | 2 MB | 2026-12 124 | 124 | 100.0% |
| dietary | 28 | 10 | 10 | 2 MB | 2026-12 28 | 28 | 100.0% |
| windows | 2 | 2 | 2 | 0 MB | 2026-12 2 | 2 | 100.0% |
| charges | 1 | 1 | 1 | 0 MB | 2026-12 1 | 1 | 100.0% |

## Seed clocks

- fixtures/history/customer-1.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-2.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-3.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-4.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-5.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-6.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-7.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-8.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-9.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-10.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-11.json: 2027-01-01T05:00:00Z
- fixtures/history/customer-12.json: 2027-01-01T05:00:00Z

## Examples: the saved original page (names masked) beside the stored record, one picture each

- items: items-25, items-54
- dietary: dietary-19

## Review notes (advisory)

- menus: 14 in the seed against 14 on the product (Two sites, six categories, Dec 15 at noon. Count distinct entries per menu, excluding duplicate Includes markup.)

- menus: filter category has values with fewer than 5 records: {'Breakfast': 4, 'Lunch': 2, 'Bowl Food': 2, 'Cakes, Bakes & Snacks': 2, 'Finger Food': 2, 'Drinks': 2}

- items: 124 in the seed against 124 on the product (Two sites, six categories, Dec 15 at noon. Count distinct entries per menu, excluding duplicate Includes markup.)

## Evidence checks

PASS
