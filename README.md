# Agentic Power BI

Build Power BI reports with a coding agent. You make the decisions, the agent does the building, and three gates keep you in control.

```text
 /grill-report      /to-report-spec      /implement-report                      review-report     /publish-report
 ┌──────────┐       ┌──────────────┐     ┌──────────────┐    ┌──────────────┐   ┌────────────┐    ┌───────────┐
 │ Interview │ ───▶ │ Spec + mock  │ ──▶ │ Semantic     │ ─▶ │ Report pages │ ─▶│ Spec and   │ ─▶ │ Workspace │
 │ idea.md   │      │ report-spec  │  ▲  │ model + tests│ ▲  │ PBIR + loop  │   │ standards  │ ▲  │ optional  │
 └──────────┘       └──────────────┘  │  └──────────────┘ │  └──────────────┘   └────────────┘ │  └───────────┘
                               Gate 1: spec        Gate 2: numbers                       Gate 3: publish
```

The model is built through Microsoft's modeling MCP server. The pages are written as PBIR files. The Desktop Bridge reloads Power BI Desktop and takes screenshots, so the agent sees what it built.

## Quick start

You need Node.js 20 or later. Building and rendering also need a Windows PC with Power BI Desktop, see [docs/windows-setup.md](docs/windows-setup.md).

```bash
npm install
npm run doctor
```

Then open the folder in GitHub Copilot (CLI or VS Code) and start:

```text
/grill-report I need a monthly sales report for our regional managers
```

| Step | You type | You do |
| --- | --- | --- |
| 1 | `/grill-report <idea>` | Answer questions until the idea holds |
| 2 | `/to-report-spec <slug>` | Check metrics and `mock.html`, approve the spec |
| 3 | `/implement-report <slug>` | Enter database credentials in Desktop, approve the numbers |
| 4 | nothing | The agent builds pages, reloads, looks at screenshots and reviews |
| 5 | `/publish-report <slug>` | Approve the target, if you want to publish |

Something looks wrong? Paste the error or a screenshot and ask for `fix-report`. The agent fixes it and records it, so the next report does not repeat it.

**First run:** open `reports/sales-performance/SalesPerformance.pbip` on the Windows PC and press Refresh. It is a small complete example with embedded, fictitious data.

## Where each step runs

| | Mac or Linux | Windows with Power BI Desktop |
| --- | --- | --- |
| Interview, spec, mock, static checks | yes | yes |
| Model through the local MCP server | no on macOS | yes |
| Refresh, DAX tests, reload, screenshots | no | yes |

A good split: grill and specify on the Mac, push, then run `/implement-report` on the Windows PC.

## What is in the box

```text
AGENTS.md               Rules and routing for the agent
GLOSSARY.md             Metrics that mean the same in every report
.github/skills/         The workflow skills, plus vendored skills from Microsoft and Matt Pocock
.github/instructions/   Rules that load when model or report files are edited
.github/mcp.json        MCP server for Copilot CLI (.vscode/mcp.json for VS Code)
design-system/          Tokens, theme, layouts, rules, preview.html
templates/              Idea, spec, base model with Date table, schema query
scripts/                Scaffold, spec check, mock, page builder, report check, theme, upstream
docs/                   Setup, model standards, checklist, findings, decisions
reports/<slug>/         One folder per report: _brief/, PBIP, model, pages
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run doctor` | Shows what works on this machine |
| `npm run new -- <slug> "Name"` | Creates a report folder with base model and theme |
| `npm run check:spec -- <slug>` | Checks sections, layout grid, colors and bindings of a spec |
| `npm run mock -- <slug>` | Draws the spec as an HTML wireframe |
| `npm run build:pages -- <slug>` | Writes the first version of all pages from an approved spec |
| `npm run check -- <slug>` | Validates model and report against Microsoft's CLI and the project rules |
| `npm run design` | Rebuilds theme and preview from the tokens, checks contrast |
| `npm run theme -- <slug>` or `--all` | Applies the current theme to reports |
| `npm run upstream` | Restores the vendored skills, `--latest` moves them to the newest version |

## Make it yours

- **Colors and type:** edit `design-system/tokens.json`, then `npm run design` and `npm run theme -- --all`.
- **Layouts:** add a grid to `design-system/layouts.yaml`.
- **Standards:** extend `docs/model-standards.md` and `docs/checklist.md`.
- **Metrics:** replace the examples in `GLOSSARY.md`.

## Updating the vendored skills

`upstream.lock.json` pins an exact commit for each source. To update, run `npm run upstream -- --latest`, read the diff, run `npm run check -- sales-performance`, and commit skills and lock file together. The report CLI (`package.json`) and the MCP server (`.github/mcp.json`, `.vscode/mcp.json`) are pinned as well. Move them in the same step, because skills and tools are released together.

## Good to know

- The modeling MCP server, the Report Authoring skill and the Desktop Bridge are young and change often. Several of them are in preview.
- `build:pages` covers text, slicers, cards, line, bar, column, table and matrix. The agent authors other visuals with Microsoft's skill.
- The scripts expect the semantic model in the report folder. For a report on a published model, let the agent work with `powerbi-report-cli` directly.
- Query results and metadata the agent reads go to your AI provider. Clarify that with your data protection officer before you connect production data.

## Credits

- [Matt Pocock's skills](https://github.com/mattpocock/skills) (MIT): grilling, spec first, two-axis review, writing for agents
- [Microsoft skills-for-fabric](https://github.com/microsoft/skills-for-fabric) (MIT): model and report mechanics
- [Power Skills, "Automate Your Power BI Report"](https://www.youtube.com/watch?v=p4UC4snbnv0): idea file, design system for agents, findings log that feeds the checklist
- [IBM Carbon Design System](https://carbondesignsystem.com/): inspiration for the look

License texts are in `docs/licenses/`.
