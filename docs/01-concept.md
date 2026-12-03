# 1 · The concept

## The question

If you run collections for a residential building, you live with three questions every month:

1. Who has paid?
2. Who is late, and by how much?
3. What is empty?

The usual answer is a table with 168 rows and a status column, maybe a donut chart on top. It works, but nobody remembers it. You can't point at it in a meeting and say "that one".

## The idea

A residential tower already is a grid of homes. Every window is one unit. So I made the window the data point:

| Window light | Status |
|---|---|
| Warm white | Paid |
| Amber | Due this week (falls due on the 8 Nov debit run) |
| Red glow | Overdue |
| Dark | Vacant, developer stock, not billed |

Once you accept that, the whole dashboard follows. A floor is a row of the register. The facade is the report. Drill-down stops meaning "another table" and starts meaning "get closer": from the tower at dusk, to a cutaway model, to the floor plan, to one apartment.

## The five views

| View | What it answers | Art |
|---|---|---|
| **Tower** | Where are the problems, at a glance | Photograph of the tower at blue hour (day version for the light theme) |
| **Section** | How arrears sit by floor and how old they are | A cutaway architectural model, every apartment visible |
| **Ledger** | The arrears list, sortable, linked to the windows | The facade drawn flat, at night, mirrored in a pool |
| **Floor** | The six homes of one floor | A presentation floor plan, six traced polygons |
| **Unit** | One home: who lives there, 12 months of payments, reminders sent | An interior render by home type |

## Rules I kept

- **Every number is computed.** 168 homes come from a seeded generator (`src/data/units.js`). The headline, the KPIs, the ageing table and the takeaways are calculated from those rows. Nothing is typed in by hand, and nothing the image model invented ever reaches the screen.
- **The image carries no data.** The generated pictures are plates: clean photographs with no text and no UI. Everything that carries a number is code drawn on top, sized by the number.
- **The filter highlights, it never re-scopes.** Clicking "Overdue" dims the other windows. The KPIs stay whole, so you never lose the context of the building.
- **Status is not colour alone.** Each status also has a shape (solid dot, half dot, ringed dot, empty ring) and a word, so it survives colour blindness and a black and white print.
- **Day and night are designed, not inverted.** The light theme uses a late-morning photograph and a paper-print ledger; the dark theme uses blue hour and lit windows.

## The data, in one paragraph

Tower A has 28 floors and six homes per floor, A to F, west to east. A and F are large 3-bed corner homes, B and E are 2-beds, C and D are 1-beds; floors 26 to 28 are penthouses. Fees run from about USD 900 to USD 3,500 a month. As of 5 Nov 2026: 139 paid, 14 due this week, 9 overdue, 6 vacant; USD 28,760 in arrears; 89.7% of November fees collected by value. Every name and number is fictional.

Next: [2 · Art first: how the images were made](02-art-first-images.md)
