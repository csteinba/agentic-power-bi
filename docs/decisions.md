# Decisions

Why the framework looks the way it does. Add an entry when you change direction.

| # | Date | Decision | Reason |
| --- | --- | --- | --- |
| 1 | 2026-12-25 | Builds run on a separate Windows PC | Desktop Bridge needs Windows, and the local modeling MCP server does not support macOS |
| 2 | 2026-12-25 | GitHub Copilot is the target agent, `AGENTS.md` the entry point | Other agents can read the same files. Only MCP configuration and skill folder would change |
| 3 | 2026-12-25 | One repository for framework and reports | Design system, glossary and findings apply to every report at once |
| 4 | 2026-12-25 | Upstream skills are copied at a pinned commit | Microsoft merged its report skills during 2026. Unplanned updates would break the workflow |
| 5 | 2026-12-25 | Our skills own the process, Microsoft's skills own the mechanics | Both bring an interview and a spec. Two processes would compete |
| 6 | 2026-12-25 | Tests replace TDD from Matt Pocock's `implement` | DAX is checked against trusted values, pages against screenshots |
| 7 | 2026-12-25 | No copied knowledge base as in the video | The vendored skills and the CLI catalog already contain visual roles, properties and schemas |
| 8 | 2026-12-25 | Native visuals first, Deneb on approval, no HTML Content | Fewer dependencies, theme changes reach every visual |
| 9 | 2026-12-25 | First page version is generated from the spec, later edits go into the PBIR | Repeatable start without blocking manual polish |
| 10 | 2026-12-25 | Publishing is optional and has its own gate | Reports start locally |
