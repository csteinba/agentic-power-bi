# Sales Performance: idea

Written by `/grill-report sales-performance`. This file records decisions, not discussion.
Example project with fictitious data for an outdoor retailer.

## Audience and decision

Head of Sales, monthly review. Decides which region or product needs attention next month.

## Questions the report answers

1. Is revenue ahead of last year, and is the margin holding?
2. In which months did we gain or lose against last year?
3. Which products carry the revenue?
4. Which regions grow and which shrink?

## Metrics

| Metric | Definition | Unit | Trusted value to test against |
| --- | --- | --- | --- |
| Revenue | Net order value after discounts, without tax and freight | EUR | 84,076.90 in 2025 |
| Margin (%) | (Revenue - cost of goods) / revenue | percent | 46.6% in 2025 |
| Orders | Distinct order numbers | count | 314 in 2025 |

## Sources and grain

One fact table at order line level, joined to product, region and date. Embedded sample data instead of a database.

## Slicing, filtering, security

Year (single choice, starts at 2025) and region. No row-level security.

## Pages

One page. The review looks at all four questions together.

## Decisions

| Decision | Reason |
| --- | --- |
| Year is single choice | Last-year comparisons mislead when several years are selected |
| No map | Five regions rank better in a table than on a map |

## Open points

None.
