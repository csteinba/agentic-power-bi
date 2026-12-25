---
applyTo: "reports/**/*.SemanticModel/**"
---

- Load the `semantic-model-authoring` skill and read `docs/model-standards.md` before editing.
- Prefer the modeling MCP server on the PBIP folder. Edit TMDL by hand only when it is unavailable, with tabs for indentation.
- Never change a `lineageTag` or `logicalId`. Never touch `.pbi/`.
- After a rename, update measures, relationships, the report folder, the spec and `_brief/model-tests.json`.
- Finish with `npm run check -- <slug> --model`.
