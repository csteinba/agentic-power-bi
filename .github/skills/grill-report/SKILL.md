---
name: grill-report
description: Interview the user about a new Power BI report until audience, questions, metrics, data and layout are decided. Writes _brief/idea.md. Use when a report idea is new or vague.
disable-model-invocation: true
---

# Grill a report idea

Use the `grilling` skill for the interview technique: rounds, numbered questions, a recommended answer for each. This skill supplies the design tree for Power BI and the output file.

## 1. Set up

- No folder yet: agree on a kebab-case name, then run `npm run new -- <slug> "Display Name"`.
- Read `GLOSSARY.md` and `docs/findings.md`. Skim `reports/` for a report with the same metrics. Reuse a definition that exists instead of asking again.

## 2. Look up the facts yourself

Ask the user only for decisions. Get facts from the source:

- A read-only database tool or `sqlcmd` is available: run `templates/discover-schema.sql`.
- Otherwise hand the user that file and ask for the result as CSV or text.
- From the result, work out candidate facts, dimensions, keys, date range and row counts before the next round.

Never ask for a password or connection string with credentials. Power BI Desktop asks the user for them at the first refresh.

## 3. Walk the tree

Each level depends on the one above. Ask a level only when the level above is settled.

1. **Decision.** Who opens the report, how often, and what do they do differently afterwards? A report without a decision is an export. Say so.
2. **Questions.** At most seven questions the report answers, in order of importance.
3. **Metrics.** For each question: definition in words, unit, what is excluded, what it is compared with (last year, plan, target). Challenge any metric with two possible readings, such as revenue before or after returns.
4. **Trusted values.** For each metric, one number the user trusts, with period and source. Without it nobody can tell later whether the model is right.
5. **Data.** Database product, tables, grain of each fact, keys, history, refresh frequency. Import is the default. DirectQuery needs a stated reason: freshness, volume or source-side security.
6. **Calendar and security.** Fiscal year start, week definition, incomplete current period. Who may see which rows?
7. **Slicing.** Filters every reader needs, default selections, drill paths.
8. **Pages.** Map questions to pages and offer two or three layouts from `design-system/layouts.yaml`. One page is a good answer.
9. **Scope.** What is explicitly left out of the first version? Any custom visual, and why does no native visual fit?

Recommend an answer for every question, based on what you found in the source. Push back when an answer contradicts an earlier one or the data.

## 4. Write it down

Fill `reports/<slug>/_brief/idea.md`. Record decisions with reasons, not the discussion. Add metrics that other reports will share to `GLOSSARY.md`.

**Done when** every heading in `idea.md` is filled, "Open points" is empty or each point has an owner, and the user confirms the summary. Then tell the user to run `/to-report-spec <slug>`.
