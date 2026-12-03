/* Measured geometry of the generated plates.
   All coordinates are SOURCE pixels of the 5504 x 3072 plates as they came out of the image model.
   The page shows a 16:9 crop of them that starts at x = 21.33 (5461.33 x 3072).
   The shipped webp files are that 16:9 crop, downscaled to 2560 x 1440: the canvas maps it back,
   so every number below stays in the original measuring space.

   How these were taken: open the plate in an image editor, read the pixel position of each
   corner, slab line and window edge, and type them here. See docs/03-plates-and-measuring.md. */

import { solveH } from './homography.js';
import { UNITS, FLOORS } from '../data/units.js';

export const SRC = { x0: 21.33, w: 5461.33, h: 3072 };

/* TOWER (Exhibit 1): the front facade is a plane, so 4 measured corners are enough to place
   every window by a homography. The bay and glass edges are measured once, flat, in facade units. */
export const T_CORNERS = [[2240, 270], [3255, 270], [3255, 2544], [2240, 2544]];
export const T_BAY = [[2300, 2386], [2520, 2735], [2790, 2852], [2900, 2962], [3005, 3072], [3100, 3215]];
export const T_GLASS = [[296, 362], [393, 458], [489, 552], [580, 643], [671, 735], [760, 826], [851, 902], [924, 979], [1000, 1055], [1075, 1132], [1150, 1209], [1225, 1285], [1301, 1363], [1378, 1433], [1452, 1509], [1528, 1587], [1603, 1663], [1679, 1740], [1755, 1817], [1831, 1894], [1908, 1970], [1983, 2047], [2059, 2125], [2136, 2202], [2213, 2285], [2296, 2367], [2382, 2451], [2464, 2535]]; // floor 28 first

/* SECTION (Exhibit 2): the model photo is not a clean plane, so 29 slab lines were measured at
   six columns and interpolated. The perspective lives in these numbers. */
export const S_X = [2370, 2620, 2830, 2980, 3160, 3340];
export const S_Y = [
  [226, 330, 424, 520, 606, 690, 776, 860, 944, 1029, 1114, 1196, 1279, 1361, 1444, 1526, 1608, 1690, 1774, 1858, 1942, 2026, 2110, 2194, 2280, 2364, 2448, 2534, 2630],
  [238, 342, 434, 530, 614, 698, 781, 864, 948, 1032, 1114, 1196, 1279, 1362, 1444, 1526, 1608, 1690, 1773, 1856, 1939, 2022, 2106, 2190, 2272, 2356, 2439, 2523, 2618],
  [248, 352, 444, 538, 620, 703, 786, 868, 950, 1034, 1116, 1198, 1280, 1362, 1444, 1526, 1608, 1690, 1773, 1856, 1938, 2020, 2102, 2184, 2266, 2349, 2432, 2514, 2608],
  [255, 359, 449, 543, 625, 706, 789, 870, 952, 1034, 1116, 1198, 1280, 1362, 1444, 1526, 1610, 1692, 1772, 1854, 1936, 2017, 2099, 2180, 2262, 2344, 2426, 2508, 2602],
  [264, 368, 456, 550, 630, 711, 792, 874, 954, 1035, 1116, 1198, 1280, 1363, 1445, 1528, 1610, 1692, 1772, 1854, 1934, 2015, 2096, 2177, 2258, 2338, 2420, 2500, 2594],
  [275, 376, 463, 555, 635, 716, 796, 877, 957, 1037, 1117, 1199, 1282, 1364, 1446, 1528, 1610, 1692, 1772, 1852, 1932, 2013, 2093, 2172, 2253, 2333, 2413, 2494, 2584]];
export const S_APT = [[2286, 2456], [2507, 2700], [2747, 2886], [2901, 3040], [3051, 3238], [3245, 3400]];

/* LEDGER (Exhibit 3): a flat elevation. 28 rows from y 452 at a 74.04 px pitch;
   17 pane columns grouped into the six homes. L_WL is the waterline of the reflecting pool. */
export const L_TOP = 452, L_P = 74.0357, L_WL = 2652;
export const L_CELLS = [[[567, 633], [663, 729], [759, 825], [855, 929]], [[958, 1025], [1055, 1122], [1151, 1218]], [[1342, 1409], [1438, 1545]], [[1555, 1640]], [[1766, 1833], [1863, 1930], [1960, 2026]], [[2056, 2167], [2197, 2267], [2297, 2363], [2393, 2460]]];

/* FLOOR PLAN (Exhibit 4): six apartments traced as polygons on the generated plan,
   shown through a 4860 x 2080 window of it. */
export const P_VIEW = [330, 560, 4860, 2080];
export const P_POLY = [
  [[440, 640], [1730, 640], [1730, 1085], [1420, 1085], [1420, 2330], [440, 2330]],
  [[1440, 1280], [2280, 1280], [2280, 2330], [1440, 2330]],
  [[2300, 1280], [2740, 1280], [2740, 2330], [2300, 2330]],
  [[2780, 1280], [3185, 1280], [3185, 2330], [2780, 2330]],
  [[3210, 1280], [4085, 1280], [4085, 2330], [3210, 2330]],
  [[4100, 640], [5090, 640], [5090, 2330], [4100, 2330]]];

/* ---------------------------------------------------------------- derived shapes, one per unit */

/** Facade units (u, v in 0..1) to plate px, solved from the 4 measured corners. */
export const TH = solveH([[0, 0], [1, 0], [1, 1], [0, 1]], T_CORNERS);
const FW = T_CORNERS[1][0] - T_CORNERS[0][0], FHt = T_CORNERS[2][1] - T_CORNERS[0][1];
const toFacade = (x, y) => [(x - T_CORNERS[0][0]) / FW, (y - T_CORNERS[0][1]) / FHt];

/** Tower window quad of every unit, in plate px: [[x,y] x 4], clockwise from top left. */
export const T_QUAD = {};
UNITS.forEach(u => {
  const [x0, x1] = T_BAY[u.idx], [y0, y1] = T_GLASS[FLOORS - u.floor];
  T_QUAD[u.id] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => TH(toFacade(x, y)));
});

/** Piecewise linear interpolation over the six measured section columns. */
export const lerpX = (arr, x) => {
  if (x <= S_X[0]) return arr[0] + (arr[1] - arr[0]) * (x - S_X[0]) / (S_X[1] - S_X[0]);
  for (let i = 0; i < S_X.length - 1; i++) if (x <= S_X[i + 1]) return arr[i] + (arr[i + 1] - arr[i]) * (x - S_X[i]) / (S_X[i + 1] - S_X[i]);
  const n = S_X.length - 1; return arr[n] + (arr[n] - arr[n - 1]) * (x - S_X[n]) / (S_X[n] - S_X[n - 1]);
};
/** y of slab line k (0 = roof underside) at plate x. */
export const secY = (k, x) => lerpX(S_Y.map(col => col[k]), x);

/** Section apartment quad of every unit, in plate px. */
export const S_QUAD = {};
UNITS.forEach(u => {
  const k = FLOORS - u.floor, [xl, xr] = S_APT[u.idx];
  S_QUAD[u.id] = [[xl, secY(k, xl) + 9], [xr, secY(k, xr) + 9], [xr, secY(k + 1, xr) - 7], [xl, secY(k + 1, xl) - 7]];
});

/** Ledger pane rectangles of every unit, in plate px: [x0, y0, x1, y1] per pane. */
export const L_RECTS = {};
UNITS.forEach(u => {
  const top = L_TOP + (FLOORS - u.floor) * L_P;
  L_RECTS[u.id] = L_CELLS[u.idx].map(([a, b]) => [a, top + 3, b, top + 57]);
});

/** Point in quad (ray casting) and the bounding box of a quad. */
export const inQuad = (q, x, y) => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; };
export const qBox = q => { const xs = q.map(p => p[0]), ys = q.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };

/** Plate px to a 1600 x 900 page (the same mapping the stage uses; Power BI uses it too). */
export const toPage = ([x, y]) => [((x - SRC.x0) / SRC.w) * 1600, (y / SRC.h) * 900];
