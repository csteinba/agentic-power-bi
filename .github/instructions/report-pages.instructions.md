---
applyTo: "reports/**/*.Report/**"
---

- Load the `powerbi-report-cli` skill in `authoring` mode and read `design-system/DESIGN.md` before editing.
- Look up roles, properties and enums with `npx powerbi-report-author catalog describe` and `formatting search`.
- Keep existing `$schema` versions. Edit JSON as parsed objects, never with regular expressions.
- Theme files under `StaticResources/RegisteredResources` are generated. Change `design-system/tokens.json` instead.
- Finish with `npm run check -- <slug>`, a reload and a look at the screenshot.
