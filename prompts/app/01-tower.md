# Prompt 1 · Tower view

Paste this into the chat bar of Power BI Desktop for Apps, with the semantic model **MeridianResidences** connected (Get data) and these four files attached (drag them into the chat bar):

- `public/art/tower-night.webp` and `public/art/tower-day.webp` (the plates)
- `docs/img/approved-mock.png` (the art direction)
- `standalone/index.html` (the original single-file study)

---

Build "Meridian Residences", a units-control app for the collections team of a residential tower: Tower A, 28 floors, six homes per floor (A to F), 168 homes. The company and every number are fictional; this is a portfolio study.

The idea: every window on the tower photograph is one home, and its light is that home's November payment status. Warm white is Paid, amber is Due this week, a red glow is Overdue, dark is Vacant. The team should see in one glance which homes are behind, then drill into a floor and into a home.

Data: use the connected semantic model MeridianResidences. Read its metadata before writing any DAX; every table, column and measure has a description. The pieces this screen needs:
- Measures, all in the _Measures table: Headline, Lead, Collection Rate, Fees Collected, Fees Billed, Arrears, Overdue Homes, Oldest Days Overdue, Due Homes, Fees Due This Week, Vacant Homes, Occupied Homes, Owner-occupied Homes, Tenanted Homes.
- fact_unit_status: one row per home, its status as of 5 Nov 2026 (status_key), days_overdue, arrears_usd.
- dim_unit (floor, position, home_type, monthly_fee_usd, resident_name), dim_status (status_label, colour_day, colour_night).
- geo_shape: the measured outline of every window on a 1600 x 900 page. Use view = "tower"; x1,y1 to x4,y4 are the four corners, clockwise from top left.
- fact_fee: the 12-month payment history of each home.

The attached index.html is the original study. Match its layout, typography, colours and interactions as closely as you can; the plates are the same images it uses.

Screen 1, Tower (build only this for now):
1. A 16:9 stage that scales to fit the window, with no page scroll. The plate fills the stage edge to edge: tower-night in the dark theme, tower-day in the light theme.
2. A canvas over the plate draws every window from geo_shape in page coordinates (x times stage width / 1600, y times stage height / 900), tinted by status the way index.html does it: multiply blend for the tint, screen blend for light, and a soft, slowly pulsing red glow only around overdue windows. Vacant windows go dark.
3. Left panel: the headline from [Headline] in the serif, the line from [Lead], then a key-value list: Collected by value ([Collection Rate], with [Fees Collected] of [Fees Billed] underneath), Arrears, Overdue (with the oldest days), Due this week (with [Fees Due This Week]), Vacant (not billed), Occupied (owner-occupied and tenanted). Then three short key takeaways computed from the data.
4. Right panel: a floor register, floor 28 at the top down to floor 1. One row per floor: the floor number (PH on 26 to 28), six status dots for homes A to F, the open items ("2 overdue · 1 due", "all paid", "1 vacant") and the collection rate of that floor. Hovering a row lights that floor band on the tower; hovering a dot or a window shows a tooltip with unit, resident, status, days overdue, arrears and monthly fee.
5. Bottom bar: the legend is the filter. Four status chips with counts; clicking a chip dims the windows and dots that do not match, without changing the KPI figures. Add a floor range and the note "Fictional data for a portfolio study".
6. Clicking a window or a dot opens a side sheet for that home: resident, status, fee, arrears, and a 12-cell payment strip from fact_fee (on time, late with days, unpaid, due).

Look and feel: Instrument Serif for the headline and the big numbers, Hanken Grotesk for everything else (Google Fonts). Take the CSS variables from index.html: light theme --bg #f3f0e9, --panel #fbfaf6, --ink #191b20, --accent #8a6a32; dark theme --bg #0c1018, --panel #111621, --ink #ece6da, --accent #c9a66b; status colours from dim_status. Hairline borders, square corners, small caps labels with letter spacing, tabular numbers. No drop shadows, no rounded cards, no gradients on panels. A day and night toggle in the top bar.

Rules:
- One query for the 168 homes and one for the window geometry, cached and shared by every component.
- Use the model's format strings: USD with thousands separators, percentages with one decimal.
- Loading, empty and error states.
- Validate in the browser at 1600 x 900 and at 390 px wide (on a phone the stage becomes one column).

Give me a short plan, build it, run the build, and tell me what you could not match. Later prompts will add the Section, Ledger, Floor plan and Unit dossier views from index.html.
