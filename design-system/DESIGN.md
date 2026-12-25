# AgenticCarbon design rules

Inspired by IBM Carbon: neutral surfaces, square tiles, thin borders, one accent color. The values live in `tokens.json`, the page grids in `layouts.yaml`. Open `preview.html` to see both.

## Color

- **Primary blue `#7090b7` marks the current value.** Use it for bars, lines and areas. It has 3.3:1 contrast on white, which is enough for marks and too little for text.
- **Slate grey `#5e6a71` marks the comparison**: last year, plan, average. Draw comparison lines dashed so that color is not the only cue.
- **Colored text and active states** use `primaryStrong` `#47658c`.
- **Categorical colors** are for true categories without a ranking. Assign them in token order and stop at six. Group the rest as "Other". One metric keeps one color on every page.
- **Red, amber and green mean status only.** Pair them with a sign, icon or word.
- **Heatmaps and gradients** run light to dark in blue. Use the diverging colors only around a real midpoint such as zero or plan.

## Type

Segoe UI ships with Windows, so reports look the same for every reader. IBM Plex would need an installation. Sizes are in `tokens.json`. Page titles are 20 pt, KPI values 28 pt, and nothing on a page is smaller than 10 pt.

## Page

- The canvas is 1920 x 1080 with a 32 px margin, 24 px gutters and an 8 px snap.
- Pick a layout from `layouts.yaml` by its `use_when` line. Adjust regions only when the content needs it.
- The title is the question the page answers. The subtitle gives scope and unit. State a number in a title only through a measure, because a fixed claim is wrong after the next refresh.
- The most important metric sits top left, detail sits at the bottom.
- Up to three dropdown slicers go in the header band. More slicers go in a rail on the left.
- Keep it to eight data visuals per page. Beyond that, add a page or a drillthrough.

## Visuals

| The question is about | Use | Notes |
| --- | --- | --- |
| Current state of 2 to 6 metrics | one multi-value `cardVisual` | Always include a comparison such as YoY |
| Change over time | `lineChart` | At most four lines. Start with the value axis Power BI picks, never use a second axis |
| Ranking | `barChart`, sorted by value | Horizontal, because names stay readable |
| Few periods or ordered groups | `columnChart` | Up to twelve columns, natural order |
| Parts of a whole | `barChart` with share labels | Readers compare lengths better than angles |
| Exact values, several metrics | `pivotTable` | Dimensions in Rows, measures in Values |
| Relationship of two metrics | `scatterChart` | Written with the `powerbi-report-cli` skill |
| Location matters itself | `azureMap` | Otherwise rank the regions |

Every data visual has a title that names metric and dimension, a subtitle with the unit, and an alt text.

## Custom visuals

Native visuals come first. Deneb is the only standing alternative and needs three things: no native visual fits the question, the spec lists it under `custom_visuals` with a reason, and the tenant allows it. Deneb specs use the same tokens. HTML Content is not part of this design system, because its markup lives in DAX measures that are hard to test and to restyle.

## Changing the system

Edit `tokens.json`, run `npm run design`, look at `preview.html`, then run `npm run theme -- --all`. The theme file name carries a content hash, so Power BI Desktop never shows a cached version. Colors written into a visual by hand do not follow the theme. `npm run check` lists them.
