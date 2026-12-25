---
report: {{SLUG}}
status: draft            # draft | approved. Only the user's explicit yes changes this.
approved_on:             # YYYY-MM-DD
language: English
entry_mode: sql          # sql | existing-model | files
storage_mode: Import     # Import | DirectQuery, with the reason under Decisions
custom_visuals: []       # for example [deneb]. Empty means native visuals only.
---

# {{TITLE}}: report spec

## Audience and decision

Who opens this report, how often, and which decision follows from it.

## Questions

Numbered. Every visual on every page answers one of these.

1. {{QUESTION}}

## Metrics

| Measure | Definition in words | Unit and format | Home table |
| --- | --- | --- | --- |
| {{MEASURE}} | {{DEFINITION}} | {{UNIT}} | {{TABLE}} |

## Sources and grain

| Model table | Role | Source object | One row is | Key |
| --- | --- | --- | --- | --- |
| {{TABLE}} | fact or dimension | schema.object | {{GRAIN}} | {{KEY}} |

Relationships, refresh frequency, history and row-level security go here.

## Acceptance values

Numbers from a source the user trusts, at the total and for at least one breakdown. They become `_brief/model-tests.json`.

| Measure | Filter | Expected | Trusted source |
| --- | --- | --- | --- |
| {{MEASURE}} | {{FILTER}} | {{VALUE}} | {{SOURCE}} |

## Decisions

| Decision | Reason |
| --- | --- |

## Out of scope

## Design contract

Layouts: `design-system/layouts.yaml`. Rules: `design-system/DESIGN.md`. This block is authoritative for the build.

```yaml
Design Brief:
  generated_by: powerbi-report-cli
  contract_version: 1
  mode: greenfield
  design_identity:
    tone: "AgenticCarbon: calm, dense, square tiles, thin borders"
    signature: "Primary blue marks the current value, slate grey its comparison"
  archetype: Executive
  navigation_model: none
  color_map:
    - { measure: "{{TABLE}}[{{MEASURE}}]", color: "#7090b7" }
  pages:
    - name: "{{PAGE}}"
      role: landing
      archetype: Executive
      layout_variant: A
      variant_rationale: "{{WHY}}"
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 32, gutter: 24, snap: 8 }
        grid:
          columns: 12
          rows: 12
          regions: {}
        placements: []
        space_audit:
          unplaced_regions: []
          balance_rationale: "{{WHY}}"
  accessibility:
    alt_text_strategy: "Say what the visual shows and what to look for"
  theme:
    base: design-system/tokens.json
```
