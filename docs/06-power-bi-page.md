# 6 · The same page, inside Power BI

Chapter 5 builds the app in Power BI Desktop for Apps. This chapter puts the original page itself into a Power BI report, as one report page fed by the semantic model from [chapter 4](04-semantic-model.md). Nothing is redrawn: the tower, the section, the ledger, the floor plans, the unit dossiers, the camera moves, the drawer, the Collections desk and the day and night plates are the standalone page, running inside Power BI.

The result is the `Tower` page of [`/powerbi/MeridianResidences.pbip`](../powerbi). It holds one visual, 1600 x 900, edge to edge.

![The Tower page in Power BI Desktop](img/power-bi-page/tower-page-in-power-bi-desktop.jpg)

## Why one visual, and not many small ones

There were two ways to do it:

1. **Many small HTML visuals**, one per component (KPI panel, floor register, legend, tower), laid out with Power BI's own grid. Native cross filtering between them, but the effects would not survive: the "HTML Content" style visuals render markup and CSS only, and this page is mostly JavaScript (a canvas that paints 168 windows through a measured homography, camera moves, a drawer that slides a floor out of the section, hover and click on every window).
2. **One custom visual that IS the page.** A Power BI visual is a small web app in a sandboxed iframe. Put the whole page in it and every effect is the original, 1:1, because it is the original code.

The second is what this repo does. The visual is not a screenshot and not an iframe of a website: it is built from the page's own source, packaged as a `.pbiviz`, stored inside the PBIP, and its data comes from the model.

## What it took

A Power BI visual lives in a sandbox: it cannot fetch files or fonts, it does not own the URL, it has no storage, forms do not submit, and Power BI styles the page around it. The page had to keep working, untouched in spirit, inside all of that: the art and the type travel inside the package, the navigation and the day and night choice live in memory, and the page is shielded from the host's own styles. It is the same page, held by a different container.

The tool that ports an HTML page into a Power BI visual, and the visual's source, are not published. The compiled visual is: [`powerbi-visual/meridian-residences-tower.pbiviz`](../powerbi-visual).

## How the model feeds it

The visual takes two fields:

| Field well | Field |
|---|---|
| Unit | `dim_unit[unit_id]` |
| Unit record (JSON) | `[Unit Record JSON]` |

[`[Unit Record JSON]`](../scripts/dax/unit-record-json.dax) writes one home as one JSON object: its attributes from `dim_unit`, its November status from `fact_unit_status`, its 12 billing months from `fact_fee` and its reminders from `fact_reminder`. The visual turns the 168 rows back into the page's units, and the page computes every figure from them, exactly as it does in the browser.

```
semantic model ──► [Unit Record JSON] x 168 ──► the page's units ──► the page's own logic
```

I checked it with a test, not a screenshot: the units rebuilt from the model's rows equal the page's seeded units, field by field and month by month, all 168 of them. So the 13 validated figures match:

| Figure | Value |
|---|---|
| Homes | 168: 139 paid, 14 due this week, 9 overdue, 6 vacant |
| Arrears | USD 28,760 |
| Collected, by value | 89.7% |
| Oldest overdue | 96 days |
| Due on the 8 Nov debit run | USD 15,340 |
| Floors with arrears / reminders sent | 9 / 41 |
| Headline | Nine homes are overdue; USD 28,760 is in arrears. |

The packaged visual was also driven end to end in a sandbox like Power BI's (Tower, Section, Ledger, a floor, a unit, the register, the Collections desk, day and night) with no errors, before it went into the report.

## Use it

- **Open the report:** `powerbi/MeridianResidences.pbip` in Power BI Desktop. The visual is stored inside the report, so there is nothing to import.
- **Use the visual in another report:** see [`powerbi-visual/`](../powerbi-visual).

## Settings

Format pane, **Display**:

- **Opening light**: Night or Day. The page's own day/night switch still works.
- **Opening view**: Tower, Section or Ledger. Put the visual on more than one report page, each opening on a different view, and Power BI's own page navigation, bookmarks and PDF export reach every view.
- **Motion**: off freezes the page in its still state (no breathing windows, no spotlight, no camera moves). Useful for export to PDF and for subscriptions.

![The ledger, opened by the Opening view setting, in Power BI Desktop](img/power-bi-page/ledger-page-in-power-bi-desktop.jpg)

## Limits, said plainly

- It is one visual, so Power BI's own cross filtering does not reach inside it, and its filters are the page's own (status chips, floors, arrears band). It is drawn for the whole tower: a report filter that removes homes would leave dark windows, so keep the page unfiltered.
- The page's actions (log a payment, send a reminder, with undo) change the page for that session only. There is no write-back to the model.
- Publishing a report with a private visual to a tenant depends on the admin setting for visuals made with the Power BI SDK. In most tenants it is allowed.
