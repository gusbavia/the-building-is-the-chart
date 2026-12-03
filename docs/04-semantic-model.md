# 4 · The semantic model

The HTML study computes everything from 168 seeded rows in the browser. To bring it to Power BI and to a Fabric app, those rows became a proper star schema, with the business logic written once as DAX measures.

- CSVs: [`/data`](../data), written by `node scripts/export-data.mjs` from the same seed as the page.
- Power BI project: [`/powerbi`](../powerbi), written by `node scripts/build-semantic-model.mjs` (TMDL).
- The rows are embedded in each Power Query partition as a `#table` literal, so the model opens, refreshes and publishes with no data source, no gateway and no credentials.

## The star

```
                 dim_date
                    |
   fact_fee ---- dim_unit ---- fact_unit_status ---- dim_status
                 /     \
      fact_reminder   geo_shape
```

| Table | Grain | Rows | What it holds |
|---|---|---|---|
| `dim_unit` | one home | 168 | floor, floor band, position A to F, type, tier, area, monthly fee, occupancy, owner, resident, contact, debit day |
| `dim_status` | one status | 4 | Paid, Due, Overdue, Vacant, with the day and night colours |
| `dim_date` | one day | 396 | 1 Dec 2025 to 31 Dec 2026, marked as the date table |
| `fact_unit_status` | one home, as of 5 Nov 2026 | 168 | status, days overdue, ageing band, arrears, months unpaid, last paid, reminders sent |
| `fact_fee` | one home, one billing month | 2,016 | due date, paid date, outcome, days late, billed, paid, outstanding |
| `fact_reminder` | one reminder | 41 | date, type (courtesy, friendly, second, formal, final, payment plan call), channel |
| `geo_shape` | one shape | 812 | the measured outline of every window, apartment and pane, on a 1600 x 900 page |

`geo_shape` is not business data. It is the geometry from [chapter 3](03-plates-and-measuring.md), shipped with the model so any front end (Deneb, an SVG measure, a Fabric app) can draw the facade without re-measuring.

Relationships are all single direction, many to one. `fact_fee` uses `billing_month` as the active date and `paid_date` as an inactive one, for `USERELATIONSHIP` when you want cash by the day it arrived.

## Measures

28 measures in six display folders, in the reading order of the dashboard, all in a table called `_Measures` (Power BI Desktop refuses to open a model with a table named `Measures`; I learned that one the direct way). Every one has a description, which matters more than it used to: the coding agent in Power BI Desktop for Apps reads those descriptions before writing DAX.

| Folder | Measures |
|---|---|
| 1. Homes | Homes, Paid Homes, Due Homes, Overdue Homes, Vacant Homes, Occupied Homes, Owner-occupied Homes, Tenanted Homes |
| 2. Collections | Fees Billed, Fees Collected, Collection Rate, Fees Due This Week |
| 3. Arrears | Arrears, Arrears Share, Oldest Days Overdue, Homes Past 60 Days, Arrears Past 60 Days, Floors With Arrears |
| 4. History | Reminders Sent, Months On Time, Months Late, Months Unpaid, On-time Rate, Fees Paid |
| 5. Text | Headline, Lead |
| 6. Visual helpers | Status Colour, Floor Dots SVG |

Two that show the pattern:

```dax
Collection Rate = DIVIDE ( [Fees Collected], [Fees Billed] )

Fees Collected =
CALCULATE (
    SUMX ( fact_unit_status, RELATED ( dim_unit[monthly_fee_usd] ) ),
    KEEPFILTERS ( fact_unit_status[status_key] = "Paid" )
)
```

`KEEPFILTERS` keeps a status slicer honest: pick "Overdue" and Fees Collected goes blank instead of pretending.

The headline is a measure too, so the sentence on top of the page is always true:

```dax
Headline =
VAR n = COALESCE ( [Overdue Homes], 0 )
VAR w = SWITCH ( n, 0, "No", 1, "One", ..., 9, "Nine", ..., FORMAT ( n, "0" ) )
RETURN
    w & IF ( n = 1, " home is overdue; ", " homes are overdue; " )
        & "USD " & FORMAT ( COALESCE ( [Arrears], 0 ), "#,0" ) & " is in arrears."
```

## Checks

The model and the page agree on the same five numbers. If you change the seed or the rules, check these first:

| Check | Value |
|---|---|
| Homes | 168 |
| Paid / Due / Overdue / Vacant | 139 / 14 / 9 / 6 |
| Arrears | USD 28,760 |
| Collection Rate | 89.7% |
| Headline | Nine homes are overdue; USD 28,760 is in arrears. |

## Open it

1. Open `powerbi/MeridianResidences.pbip` in Power BI Desktop (Nov 2026 or later).
2. **Refresh**. The data is inside the model, so nothing asks for a source.
3. **Publish** to a workspace. That is what Power BI Desktop for Apps connects to in the next chapter.

Next: [5 · Building the app in Power BI Desktop for Apps](05-desktop-for-apps.md)
