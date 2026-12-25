# Model standards

Project choices on top of the vendored `semantic-model-authoring` skill. Its `references/kb/modeling-standards.md`, `dax.md` and `tmdl.md` stay the full reference.

## Shape

- Star schema. One fact per business process, the grain in the table description.
- Relationships are many-to-one with a single filter direction. An exception needs a reason in the spec.
- The `Date` table comes from `templates/model`. Auto date/time stays off.
- Load only the columns the spec needs. Hide keys and raw numeric columns.

## Source

Import is the default. DirectQuery needs a reason in the spec.

```m
let
    Source = Sql.Database(Server, Database),
    Sales = Source{[Schema = "dbo", Item = "fact_sales"]}[Data],
    Selected = Table.SelectColumns(Sales, {"order_number", "order_date", "product_key", "net_amount"})
in
    Selected
```

- `Server` and `Database` are parameters in `expressions.tmdl`. No query repeats them.
- `Sql.Database` is for SQL Server and Azure SQL. Other databases use their own connector, for example `PostgreSQL.Database` or `Snowflake.Databases`. The interview records which one.
- Shape data in the database or in foldable steps. Prefer a view over a long Power Query script.
- An `order_date` with a time part breaks the relationship to `Date`. Convert it to a date first.

## Names

- Tables: facts in the plural or named after the process (`Sales`), dimensions in the singular (`Product`).
- Columns and measures in business language with spaces: `Order Date`, `Revenue per Order`.
- Variants in parentheses: `Revenue (LY)`, `Revenue (YoY) (%)`, `Revenue (YTD)`.
- Keys end in `Key` and are hidden.

## Measures

- Every measure has a description with the business rule and unit, a format string, a display folder and a test.
- Ratios use `DIVIDE`. Blank stays blank, because a forced zero fills visuals with empty members.
- DAX variables start with an underscore: `VAR _previous = ...`. Unprefixed names can collide with reserved words.
- Columns are written `'Table'[Column]`, measures `[Measure]`.
- Last-year comparisons return blank when the previous period has no data. Decide in the spec how an incomplete current period is compared.

## Tests

`_brief/model-tests.json` holds one entry per check: `name`, `query` (DAX), `expected`, `tolerance`. Expected values come from the source system, a finance report or a separate SQL query, never from the measure under test.
