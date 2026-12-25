# Checklist

`npm run check` and `npm run check:spec` cover the mechanical rules. This list holds what needs a running Power BI Desktop or a human eye. It grows through `fix-report`.

## Model, in Desktop

- [ ] Refresh finishes without errors and every table has rows.
- [ ] Every test in `_brief/model-tests.json` matches within its tolerance.
- [ ] Dimension keys are unique, and no visual shows a "(Blank)" member that the source does not explain.
- [ ] The first and the last period return sensible comparisons.
- [ ] With row-level security: each role was tested, including a user without any mapping.

## Rendering, per screenshot

- [ ] The page question can be answered in ten seconds from the picture alone.
- [ ] No visual shows an error, a gray box or an empty frame.
- [ ] No text is cut off: titles, KPI values, axis labels, table headers.
- [ ] Bars are sorted by value, months are in calendar order.
- [ ] Units and formats are right: currency, percent, thousands.
- [ ] The same metric has the same color everywhere.
- [ ] Value axes of bar charts start at zero.
- [ ] Slicers show their default selection, and changing them moves every visual that should move.
- [ ] Header, tiles and gutters line up with the mock.

## Before handover

- [ ] Every question in the spec has a visual, and every visual has a question.
- [ ] Opening the report from a clean clone works after a refresh.
- [ ] New shared metrics are in `GLOSSARY.md`, new problems in `docs/findings.md`.
