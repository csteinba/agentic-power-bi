---
name: fix-report
description: Diagnose and fix a Power BI error, gray visual, wrong number or layout problem, then record it so that it cannot return. Use when the user pastes a Desktop error message or a screenshot of a broken page.
---

# Fix it once

1. **Search `docs/findings.md`** for the symptom. A known cause saves the diagnosis.
2. **Reproduce it.** Get the exact text: in Power BI Desktop, "See details" on the visual, then "Copy". For a wrong number, run the measure as a DAX query through MCP.
3. **Name the layer before touching a file.**
   - Error on opening: PBIP, TMDL or PBIR syntax. Run `npm run check -- <slug>`.
   - Error on refresh: source, credentials, Power Query step or data type.
   - Gray visual: binding, measure error or missing relationship.
   - Wrong number: definition, filter context, relationship or data.
   - Looks wrong: theme, position or formatting property.
4. **Fix the cause** with the matching skill: `semantic-model-authoring` for the model, `powerbi-report-cli` for the report. Change as little as possible.
5. **Prove it** with the test that failed before, then `npm run check -- <slug>` and a fresh screenshot.
6. **Record it.** Add an entry to `docs/findings.md` with symptom, cause, fix and guard.
7. **Raise the guard** to the strongest level that fits:
   - a script can detect it: add a rule to `scripts/check-report.mjs` or `scripts/check-spec.mjs`
   - only eyes can detect it: add a line to `docs/checklist.md`
   - it needs knowledge while writing: add it to `docs/model-standards.md` or `design-system/DESIGN.md`

Leave the vendored skills unchanged. An update would overwrite your edit.
