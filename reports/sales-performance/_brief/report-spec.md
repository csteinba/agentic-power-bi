---
report: sales-performance
status: approved
approved_on: 2026-12-25
language: English
entry_mode: files
storage_mode: Import
custom_visuals: []
---

# Sales Performance: report spec

Example project with fictitious data. Use it as the pattern for your own specs.

## Audience and decision

The Head of Sales opens the report once a month and decides which region or product needs attention next.

## Questions

1. Is revenue ahead of last year, and is the margin holding?
2. In which months did we gain or lose against last year?
3. Which products carry the revenue?
4. Which regions grow and which shrink?

## Metrics

| Measure | Definition in words | Unit and format | Home table |
| --- | --- | --- | --- |
| Revenue | Net order value after discounts, without tax and freight | EUR, `#,##0` | Sales |
| Revenue (LY) | Revenue for the same dates one year earlier | EUR, `#,##0` | Sales |
| Revenue (YoY) (%) | Change of revenue against Revenue (LY), blank without a previous year | percent, one decimal, signed | Sales |
| Cost | Cost of goods sold for the order lines | EUR, `#,##0` | Sales |
| Margin | Revenue minus cost | EUR, `#,##0` | Sales |
| Margin (%) | Margin divided by revenue | percent, one decimal | Sales |
| Orders | Distinct order numbers | count, `#,##0` | Sales |
| Revenue per Order | Revenue divided by orders | EUR, two decimals | Sales |

## Sources and grain

| Model table | Role | Source object | One row is | Key |
| --- | --- | --- | --- | --- |
| Sales | fact | sample-data/sales.csv, embedded | a product on an order | none |
| Product | dimension | inline table | a product | Product Key |
| Region | dimension | inline table | a sales region | Region Key |
| Date | dimension | generated in Power Query | a day, 2023 to 2025 | Date |

All relationships are many-to-one with a single filter direction. No row-level security.

## Acceptance values

Computed from `sample-data/sales.csv` outside Power BI.

| Measure | Filter | Expected | Trusted source |
| --- | --- | --- | --- |
| Revenue | Year = 2025 | 84,076.90 | sales.csv |
| Revenue (LY) | Year = 2025 | 74,269.00 | sales.csv |
| Revenue (YoY) (%) | Year = 2025 | +13.2% | sales.csv |
| Margin (%) | Year = 2025 | 46.6% | sales.csv |
| Orders | Year = 2025 | 314 | sales.csv |
| Revenue | Year = 2025, by region | North 17,404.25, South 22,243.50, West 18,402.40, Austria 17,585.55, Switzerland 8,441.20 | sales.csv |

## Decisions

| Decision | Reason |
| --- | --- |
| Year is single choice, starting at 2025 | Last-year comparisons mislead when several years are selected |
| The page title asks a question | A fixed claim would be wrong after the next refresh or filter |
| One multi-value card for all metrics | Five separate cards add borders and maintenance, not information |

## Out of scope

Targets, forecasts, customer analysis, mobile layout.

## Design contract

```yaml
Design Brief:
  generated_by: powerbi-report-cli
  contract_version: 1
  mode: greenfield
  design_identity:
    tone: "AgenticCarbon: calm, dense, square tiles, thin borders"
    signature: "Primary blue marks the current value, slate grey its comparison"
  archetype: Executive
  navigation_model: none
  color_map:
    - { measure: "Sales[Revenue]", color: "#7090b7" }
    - { measure: "Sales[Revenue (LY)]", color: "#5e6a71" }
  pages:
    - name: "Sales Performance"
      role: landing
      archetype: Executive
      layout_variant: A
      variant_rationale: "Two years of monthly data support a trend next to one ranked driver."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 32, gutter: 24, snap: 8 }
        grid:
          columns: 12
          rows: 12
          regions:
            header:  [1, 1, 8, 2]
            filters: [8, 1, 13, 2]
            kpis:    [1, 2, 13, 4]
            trend:   [1, 4, 8, 9]
            drivers: [8, 4, 13, 9]
            detail:  [1, 9, 13, 13]
        placements:
          - id: page_title
            region: header
            kind: textbox
            text: "Are we growing, and what drives it?"
            subtitle: "Net revenue in EUR, selected year against the year before"
          - id: year_slicer
            region: filters
            kind: slicer
            slicer_type: dropdown
            title: "Year"
            field_bindings: "Date[Year]"
            default: 2025
            single_select: true
            slot: 1
            of: 2
          - id: region_slicer
            region: filters
            kind: slicer
            slicer_type: dropdown
            title: "Region"
            field_bindings: "Region[Region]"
            slot: 2
            of: 2
          - id: kpi_strip
            region: kpis
            kind: cardVisual
            purpose: "Question 1: is revenue ahead of last year, and is the margin holding?"
            alt_text: "Key figures for the selected year: revenue, change against last year, margin, orders and revenue per order."
            field_bindings: ["Sales[Revenue]", "Sales[Revenue (YoY) (%)]", "Sales[Margin (%)]", "Sales[Orders]", "Sales[Revenue per Order]"]
          - id: revenue_trend
            region: trend
            kind: lineChart
            purpose: "Question 2: in which months did we gain or lose against last year?"
            title: "Revenue by month"
            subtitle: "EUR, dashed line is last year"
            alt_text: "Line chart of monthly revenue for the selected year, with last year as a dashed line."
            field_bindings: { Category: "Date[Month]", Y: ["Sales[Revenue]", "Sales[Revenue (LY)]"] }
            dashed: ["Sales[Revenue (LY)]"]
            sort_policy: natural_order
            color_strategy: measure_match
          - id: product_ranking
            region: drivers
            kind: barChart
            purpose: "Question 3: which products carry the revenue?"
            title: "Revenue by product"
            subtitle: "EUR, highest first"
            alt_text: "Bar chart ranking products by revenue in the selected year."
            field_bindings: { Category: "Product[Product]", Y: "Sales[Revenue]" }
            sort_policy: value_desc
            color_strategy: measure_match
          - id: region_detail
            region: detail
            kind: pivotTable
            purpose: "Question 4: which regions grow and which shrink?"
            title: "Regions against last year"
            subtitle: "EUR and percent, highest revenue first"
            alt_text: "Table of regions with revenue, last year, change, margin and orders."
            field_bindings:
              Rows: "Region[Region]"
              Values: ["Sales[Revenue]", "Sales[Revenue (LY)]", "Sales[Revenue (YoY) (%)]", "Sales[Margin (%)]", "Sales[Orders]"]
            sort_policy: value_desc
        space_audit:
          unplaced_regions: []
          largest_region: { name: detail, pct_of_content: 36 }
          balance_rationale: "The trend gets more width than the ranking because twelve months need it. The table fills the lower third without a dead band."
  accessibility:
    alt_text_strategy: "Say what the visual shows and what to look for"
    contrast_notes: "Primary blue is used for marks only, never for text"
  theme:
    base: design-system/tokens.json
```
