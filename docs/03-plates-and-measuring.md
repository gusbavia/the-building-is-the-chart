# 3 · Plates and measuring: how a light lands in the right window

The plates are photographs. The data is 168 rows. The whole trick of this dashboard is making each row land exactly on its window, in a picture that was never drawn to a grid.

All of it lives in [`src/geometry/plates.js`](../src/geometry/plates.js) and [`src/geometry/homography.js`](../src/geometry/homography.js).

## One coordinate space

The plates came out of the model at 5504 x 3072 px. The page shows a 16:9 crop of that, starting at x = 21.33. I measured everything in those original pixels and never changed them:

```js
export const SRC = { x0: 21.33, w: 5461.33, h: 3072 };
```

The shipped webp files are that crop downscaled to 2560 x 1440. The canvas maps them back, so the measurements stay valid at any size. For Power BI and the app, the same points are converted to a 1600 x 900 page by `toPage()` and exported to `data/geo_shape.csv`.

## Tower: four corners and a homography

The front of the tower is a flat plane seen at an angle. A flat plane in perspective is described exactly by a **homography**: a 3 x 3 matrix that maps any point on the plane to the photograph. Four point pairs are enough to solve it.

So I measured only:

1. The four corners of the front facade on the photograph (`T_CORNERS`).
2. The left and right edge of the glass in each of the six bays (`T_BAY`) and the top and bottom of the glass on each of the 28 floors (`T_GLASS`), along the facade.

Each window is the rectangle (bay x floor) on the flat facade, pushed through the homography. That is why the light follows the perspective of the building, and why one measurement per bay and per floor places all 168 windows.

```js
const TH = solveH([[0, 0], [1, 0], [1, 1], [0, 1]], T_CORNERS); // facade units -> photo px
T_QUAD[u.id] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => TH(toFacade(x, y)));
```

## Section: interpolated slab lines

The model photograph is not a clean plane: the lens and the model itself bend the slabs a little. Instead of a homography I measured the 29 slab lines (roof underside, 27 floors, ground slab) at six x positions (`S_X`, `S_Y`) and interpolate between them. Each apartment is the quad between two slab lines and two party walls. The perspective lives in the numbers.

## Ledger: a plain grid

The ledger plate is a flat elevation, so it is a grid: 28 rows from y 452 at a 74.04 px pitch, and 17 pane columns grouped into the six homes (`L_CELLS`). The night version draws the lit panes again, flipped, inside the reflecting pool.

## Floor plan: six polygons

The plan is a generated presentation board with no text. I traced the six apartments as polygons (`P_POLY`). The status wash is an SVG polygon with `mix-blend-mode: multiply`, so the oak floor and the furniture show through.

## Painting the light

The light is not a coloured box on top of the photo. Each window is clipped to its quad and tinted with canvas blend modes, so the glass, the frames and the reflections stay visible:

| Status | Night | Day |
|---|---|---|
| Paid | a faint warm `screen` | untouched |
| Due | warm amber `multiply` plus a soft `screen` | amber `multiply` |
| Overdue | coral `multiply`, a red `screen` that breathes, and a soft glow around the quad | red `multiply`, a thin red outline |
| Vacant | cool `multiply`, the room goes dark | grey `multiply` |
| Filtered out | darkened | washed with white |

The same quads drive hit testing: the pointer is mapped back to plate pixels, and the nearest quad within 26 px is the hovered home.

## How to measure your own plate

You don't need special tools. Open the plate in any editor that shows pixel coordinates (Photoshop, Affinity, GIMP, even Figma) at 100%, hover a corner, write down x and y. Measure in the original resolution and convert once. If your facade is a clean plane, four corners and the bay and floor edges are enough. If it bends, measure lines at a few columns and interpolate, as the section does.

Next: [4 · The semantic model](04-semantic-model.md)
