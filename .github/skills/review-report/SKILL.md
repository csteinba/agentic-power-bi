---
name: review-report
description: Review a built Power BI report on two separate axes, spec and standards, with evidence from files, test results and screenshots. Use after a build or when the user asks whether a report is good.
---

# Review a report

Review from the files and the rendered pages, not from memory of building them. Change nothing during the review.

Collect the evidence first: `npm run check:spec -- <slug>`, `npm run check -- <slug>`, the latest model test results, and fresh screenshots of every page. Mark evidence you could not get as "not run".

## Axis 1: Spec

Does the report do what `_brief/report-spec.md` asks?

- Answer every numbered question using only the screenshots. Write the answer down. If you cannot, the page fails that question, however good it looks.
- Every metric matches its definition and its acceptance value.
- Something in the report that the spec does not ask for is scope creep. List it.

## Axis 2: Standards

Does it follow `docs/checklist.md`, `docs/model-standards.md` and `design-system/DESIGN.md`?

- Skip what `npm run check` already enforces.
- Judge what a script cannot: reading order, density, truncated labels, misleading axes, titles that promise something else than the visual shows.

## Report

Keep the axes apart. A beautiful page can answer the wrong question, and a mixed list hides that.

```markdown
## Spec
| # | Finding | Evidence | Severity |
## Standards
| # | Finding | Evidence | Severity |
## Not run
```

Severity is `blocker` (wrong number, unanswered question, broken visual), `fix` or `idea`. Close with one line: ready, or the worst open finding per axis.
