---
name: publish-report
description: Publish a reviewed report and its semantic model to a Fabric or Power BI workspace after explicit approval.
disable-model-invocation: true
---

# Publish

Publishing changes what other people see. Every publish needs its own yes.

1. **Check readiness:** `npm run check -- <slug>` is clean, model tests passed, no open blocker from `review-report`, work is committed.
2. **Clarify the target:** workspace, new items or overwrite, and who has access. Resolve names to IDs by listing them. Never guess an ID.
3. **Gate 3.** Show the target workspace, the items, new or overwritten, and what overwriting replaces. Wait for an explicit yes.
4. **Publish the model first**, then the report, with the `manage-model` workflow of `semantic-model-authoring` and the `management` mode of `powerbi-report-cli`. Keep `byPath` in the repository. The published copy gets its own binding.
5. **After the upload,** the user sets data source credentials, gateway and refresh schedule in the service. Then run a refresh and repeat two or three model tests against the published model.
6. Report the items with links and what remains manual.

Without a workspace, or for a one-off handover: the user opens the project in Power BI Desktop and saves it as `.pbix`. That file contains the data, so it stays out of the repository.
