# Meridian Residences · Tower, the Power BI visual

`meridian-residences-tower.pbiviz` is the standalone page packaged as one Power BI custom visual. It is the visual on the *Tower* page of [`../powerbi/MeridianResidences.pbip`](../powerbi), already stored inside that report, so the PBIP opens with nothing to import.

## Use it in another report

1. Visualizations pane → **...** → **Import a visual from a file** → `meridian-residences-tower.pbiviz`.
2. Fields:

   | Field well | Field |
   |---|---|
   | Unit | `dim_unit[unit_id]` |
   | Unit record (JSON) | `[Unit Record JSON]` ([DAX](../scripts/dax/unit-record-json.dax)) |

3. Size it to the whole page (16:9). Format pane → **Display**: opening light (night or day), opening view (tower, section or ledger), motion.

The story of how it works is in [docs/06](../docs/06-power-bi-page.md). The source of the visual and the tool that ports an HTML page into it are not published.

Fonts embedded in the visual: Hanken Grotesk and Instrument Serif, SIL Open Font License 1.1 (see [`fonts/`](fonts)).
