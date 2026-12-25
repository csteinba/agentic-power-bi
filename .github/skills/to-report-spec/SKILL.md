---
name: to-report-spec
description: Turn a grilled idea into a buildable report spec with metric definitions, acceptance values and a mechanical layout contract, then ask for approval.
disable-model-invocation: true
---

# Idea to report spec

Synthesize, do not interview. If `_brief/idea.md` leaves a decision open that changes the build, name it and send the user back to `/grill-report`.

## 1. Read

- `reports/<slug>/_brief/idea.md` and `GLOSSARY.md`
- `design-system/DESIGN.md` and `design-system/layouts.yaml`
- `powerbi-report-cli/references/design/design-brief.md` and `design-brief-part-02.md`, for the contract. Skip its tone and archetype catalogs. The design system already made those choices.

## 2. Write `_brief/report-spec.md`

Start from `templates/report-spec.md`. `reports/sales-performance/_brief/report-spec.md` is a complete example.

- **Metrics:** exact measure names following `docs/model-standards.md`. Every measure used in a visual appears here.
- **Acceptance values:** each metric at the total and at least one metric by a dimension.
- **Placements:** every visual names the question it answers in `purpose`. A visual without a question goes. A question without a visual is a gap.
- **Bindings:** `Table[Field]`. Use `{ Category, Y }` for charts, `{ Rows, Values }` for a matrix, a list for cards and tables.
- **Extra fields this framework reads:** `title`, `subtitle`, `alt_text`, `default` and `single_select` on slicers, `dashed` for comparison lines.

`npm run build:pages` writes these kinds on its own: `textbox`, `slicer`, `cardVisual`, `lineChart`, `barChart`, `columnChart`, `clusteredBarChart`, `clusteredColumnChart`, `tableEx`, `pivotTable`. Other kinds are allowed and get authored by hand in the build.

## 3. Check

```bash
npm run check:spec -- <slug>
npm run mock -- <slug>
```

Fix every FAIL. Look at `_brief/mock.html` yourself before showing it.

## 4. Gate 1: spec approval

Show the user the questions, the metric table, the acceptance values and the path to `mock.html`. Ask one question: approve, or what should change?

Only after an explicit yes in the user's reply, set `status: approved` and `approved_on`. A request to "plan and build" at the start is not that yes. Then stop and point to `/implement-report <slug>`, ideally in a fresh session, because the spec carries everything the build needs.
