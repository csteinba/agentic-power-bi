---
name: implement-report
description: Build an approved report spec as a PBIP project, first the semantic model through the Power BI modeling MCP server, then the report pages, with a reload and screenshot loop in Power BI Desktop.
disable-model-invocation: true
---

# Build a report from its spec

Two phases with a user gate between them. The files in `reports/<slug>/` are the source of truth. Power BI Desktop only displays and calculates them.

## 0. Preconditions

- `_brief/report-spec.md` has `status: approved`. Otherwise stop and point to `/to-report-spec`.
- Read `docs/findings.md` and `docs/checklist.md`.
- Run `npm run doctor`. If Desktop or the MCP server is missing, tell the user what remains possible (files and static checks) and what does not (refresh, DAX, screenshots). Report those as not run.
- Work on a branch named `report/<slug>`. Ask before committing.

## Phase A: semantic model

Load the `semantic-model-authoring` skill, workflow `create-model`. The spec is the approved design, so skip its interview and approval step. Follow `docs/model-standards.md`.

1. **Edit offline through MCP.** Open `reports/<slug>/<Name>.SemanticModel/definition` as a PBIP folder in the modeling MCP server. Build in this order: source parameters, tables with columns, relationships, measures. Serialize back to the same folder. Without MCP, edit the TMDL files directly and say so.
2. **Set the parameters.** `Server` and `Database` come from the spec. `First Year` and `Last Year` cover the fact dates plus one comparison year.
3. **Write the tests.** Turn the acceptance values into `_brief/model-tests.json`. Pattern: `reports/sales-performance/_brief/model-tests.json`. Every measure gets a test.
4. **Check statically:** `npm run check -- <slug> --model`.
5. **Load and refresh.** Open the project with the Desktop preview (see the loop below). At the first refresh the user enters the database credentials in Desktop. Then connect MCP to the running Desktop model, read-only.
6. **Run every test query** and compare with `expected` within `tolerance`. Also confirm that dimension keys are unique and no fact row lacks a dimension.

A mismatch is a finding about the definition, the relationship, the data or the expected value. Find out which one. Never bend a measure until it matches.

### Gate 2: model approval

Show a table with measure, expected, actual and verdict, plus anything not run. Ask the user to approve the numbers. **Stop here until they do.** Pages built on wrong numbers are wasted work.

## Phase B: report

Load the `powerbi-report-cli` skill in `authoring` mode. The spec replaces its `planning` and `design` modes.

1. `npm run check:spec -- <slug>` now checks the bindings against the real model.
2. `npm run build:pages -- <slug>` writes all pages it can. It refuses to overwrite built pages.
3. Author the visuals it lists under TODO with the `powerbi-report-cli` skill. Look up roles and formatting with the CLI, never from memory.
4. `npm run check -- <slug>` until it shows no FAIL.
5. Run the loop until a full pass finds nothing.

From here on, edit PBIR files directly. `build:pages --force` throws manual work away.

## The loop

`$R` is `reports/<slug>/<Name>.Report`. Run each command on its own.

```bash
npm run check -- <slug>
npx powerbi-report-author preview "$R" --host desktop --status
npx powerbi-report-author preview "$R" --host desktop                       # first open
npx powerbi-report-author preview "$R" --host desktop --reload              # after PBIR edits
npx powerbi-report-author preview "$R" --host desktop --reload-with-model   # after TMDL edits
npx powerbi-report-author preview "$R" --host desktop --screenshot "<dir>" --all-pages
```

- **Status before open or reload.** If `hasUnsavedChanges` is true, ask the user to save or discard in Desktop. Reloading would destroy their work, and their next save would destroy yours.
- **After a model reload, recalculate** through MCP before trusting a value: `Calculate` for measures and columns, targeted `Full` for changed tables.
- **Screenshots go outside the repository**, because they show data. Follow the screenshot lifecycle in the `powerbi-report-cli` skill and delete them afterwards.
- **Look at every screenshot** against `docs/checklist.md`, section Rendering. A valid file is not a working page.

## Finish

Run the `review-report` skill, in a fresh context if your tool can start a subagent. Fix what it finds and repeat the loop. Record every problem that a check did not catch with the `fix-report` skill.

Report: pages built, tests passed and not run, open review findings, files changed. Then offer to commit.
