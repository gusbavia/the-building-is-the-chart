// Writes the star schema behind the dashboard as CSV files in /data.
// Same seed as the page, so the CSVs and the HTML show the same tower, unit for unit.
//   node scripts/export-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UNITS, TODAY, MONTHS, FLOORS } from '../src/data/units.js';
import { T_QUAD, S_QUAD, L_RECTS, toPage, qBox } from '../src/geometry/plates.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data');
fs.mkdirSync(OUT, { recursive: true });

const iso = d => (d ? d.toISOString().slice(0, 10) : '');
const r2 = n => Math.round(n * 100) / 100;
const cell = v => {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
function write(name, cols, rows) {
  const body = [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\n') + '\n';
  fs.writeFileSync(path.join(OUT, name), body, 'utf8');
  console.log(`${name.padEnd(22)} ${String(rows.length).padStart(5)} rows`);
}

const STATUS = [
  { status_key: 'Paid', status_label: 'Paid', sort_order: 1, colour_day: '#b19c72', colour_night: '#e6d8bd' },
  { status_key: 'Due', status_label: 'Due this week', sort_order: 2, colour_day: '#c4831e', colour_night: '#e0a548' },
  { status_key: 'Overdue', status_label: 'Overdue', sort_order: 3, colour_day: '#b23f2c', colour_night: '#e0614a' },
  { status_key: 'Vacant', status_label: 'Vacant', sort_order: 4, colour_day: '#9ca1a9', colour_night: '#5f6574' },
];
const OUTCOME = { ontime: 'On time', late: 'Late', unpaid: 'Unpaid', due: 'Due, not yet late', none: 'Not billed' };
const band = f => (f <= 9 ? '1 to 9' : f <= 18 ? '10 to 18' : f <= 25 ? '19 to 25' : '26 to 28 (penthouses)');
const bandOrder = f => (f <= 9 ? 1 : f <= 18 ? 2 : f <= 25 ? 3 : 4);
// Ageing of arrears, by the days since the oldest unpaid fee fell due (the same three bands as the page).
const ageing = d => (d <= 0 ? ['', 0] : d <= 30 ? ['1 to 30 days', 1] : d <= 60 ? ['31 to 60 days', 2] : ['61 days and over', 3]);

// ---------------------------------------------------------------- dimensions
write('dim_unit.csv',
  ['unit_id', 'floor', 'floor_band', 'floor_band_order', 'is_penthouse', 'position', 'position_index', 'home_type', 'tier', 'area_m2', 'monthly_fee_usd', 'occupancy', 'owner_name', 'resident_name', 'preferred_contact', 'debit_day'],
  UNITS.map(u => ({
    unit_id: u.id, floor: u.floor, floor_band: band(u.floor), floor_band_order: bandOrder(u.floor), is_penthouse: u.floor >= 26,
    position: u.pos, position_index: u.idx + 1, home_type: u.type, tier: u.tier, area_m2: u.area,
    monthly_fee_usd: u.fee, occupancy: u.occ, owner_name: u.owner, resident_name: u.resident || 'Vacant', preferred_contact: u.contact,
    debit_day: u.status === 'Vacant' ? '' : u.dueDay,
  })));

write('dim_status.csv', ['status_key', 'status_label', 'sort_order', 'colour_day', 'colour_night'], STATUS);

const dates = [];
for (let d = new Date(Date.UTC(2025, 11, 1)); d <= new Date(Date.UTC(2026, 11, 31)); d = new Date(d.getTime() + 86400000)) dates.push(d);
write('dim_date.csv', ['date', 'year', 'month_number', 'month_name', 'month_short', 'year_month', 'month_start', 'day_of_month', 'is_billing_month'],
  dates.map(d => ({
    date: iso(d), year: d.getUTCFullYear(), month_number: d.getUTCMonth() + 1,
    month_name: d.toLocaleDateString('en-AU', { month: 'long', timeZone: 'UTC' }),
    month_short: d.toLocaleDateString('en-AU', { month: 'short', timeZone: 'UTC' }),
    year_month: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`,
    month_start: iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1))), day_of_month: d.getUTCDate(),
    is_billing_month: MONTHS.some(m => m.getUTCFullYear() === d.getUTCFullYear() && m.getUTCMonth() === d.getUTCMonth()),
  })));

// ---------------------------------------------------------------- facts
// One row per unit per billing month (Dec 2025 to Nov 2026): what was billed, when it fell due, how it was settled.
const fee = [];
UNITS.forEach(u => u.hist.forEach(h => {
  const billed = h.s !== 'none';
  fee.push({
    unit_id: u.id, billing_month: iso(h.m), due_date: iso(h.dueAt), paid_date: iso(h.paidAt), outcome_key: h.s, outcome: OUTCOME[h.s],
    days_late: h.s === 'late' ? h.late : h.s === 'unpaid' ? Math.round((TODAY - h.dueAt) / 86400000) : 0,
    fee_billed_usd: billed ? u.fee : 0, fee_paid_usd: h.paidAt ? u.fee : 0, fee_outstanding_usd: h.s === 'unpaid' ? u.fee : 0,
    fee_not_yet_due_usd: h.s === 'due' ? u.fee : 0,
  });
}));
write('fact_fee.csv', ['unit_id', 'billing_month', 'due_date', 'paid_date', 'outcome_key', 'outcome', 'days_late', 'fee_billed_usd', 'fee_paid_usd', 'fee_outstanding_usd', 'fee_not_yet_due_usd'], fee);

// The status of every home as of 5 Nov 2026: the one fact the facade lights up.
write('fact_unit_status.csv', ['unit_id', 'as_of_date', 'status_key', 'days_overdue', 'ageing_bucket', 'ageing_order', 'arrears_usd', 'months_unpaid', 'last_paid_date', 'reminders_sent'],
  UNITS.map(u => ({
    unit_id: u.id, as_of_date: iso(TODAY), status_key: u.status, days_overdue: u.daysOver,
    ageing_bucket: u.arrears > 0 ? ageing(u.daysOver)[0] : '', ageing_order: u.arrears > 0 ? ageing(u.daysOver)[1] : 0, arrears_usd: u.arrears,
    months_unpaid: u.hist.filter(h => h.s === 'unpaid').length, last_paid_date: iso(u.lastPaid), reminders_sent: u.reminders.length,
  })));

const rem = [];
UNITS.forEach(u => u.reminders.forEach((r, i) => rem.push({ unit_id: u.id, reminder_seq: i + 1, reminder_date: iso(r.d), reminder_type: r.t, channel: r.ch })));
write('fact_reminder.csv', ['unit_id', 'reminder_seq', 'reminder_date', 'reminder_type', 'channel'], rem);

// ---------------------------------------------------------------- geometry for visuals
// Every shape on a 1600 x 900 page (the same 16:9 stage as the HTML), so a Power BI page of that size,
// with the plate as its background, can draw each window exactly where the photo has it.
const geo = [];
const pushQuad = (view, u, q, part = 1) => {
  const p = q.map(toPage), [x0, y0, x1, y1] = qBox(p);
  geo.push({ unit_id: u.id, view, part, x1: r2(p[0][0]), y1: r2(p[0][1]), x2: r2(p[1][0]), y2: r2(p[1][1]), x3: r2(p[2][0]), y3: r2(p[2][1]), x4: r2(p[3][0]), y4: r2(p[3][1]), cx: r2((x0 + x1) / 2), cy: r2((y0 + y1) / 2) });
};
UNITS.forEach(u => {
  pushQuad('tower', u, T_QUAD[u.id]);
  pushQuad('section', u, S_QUAD[u.id]);
  L_RECTS[u.id].forEach(([a, b, c, d], i) => pushQuad('ledger', u, [[a, b], [c, b], [c, d], [a, d]], i + 1));
});
write('geo_shape.csv', ['unit_id', 'view', 'part', 'x1', 'y1', 'x2', 'y2', 'x3', 'y3', 'x4', 'y4', 'cx', 'cy'], geo);

// ---------------------------------------------------------------- checks the page also shows
const billed = UNITS.filter(u => u.status !== 'Vacant');
const feeB = billed.reduce((a, u) => a + u.fee, 0), feeP = billed.filter(u => u.status === 'Paid').reduce((a, u) => a + u.fee, 0);
const k = s => UNITS.filter(u => u.status === s).length;
console.log(JSON.stringify({ units: UNITS.length, paid: k('Paid'), due: k('Due'), overdue: k('Overdue'), vacant: k('Vacant'), arrears: UNITS.reduce((a, u) => a + u.arrears, 0), collected_by_value: +(feeP / feeB * 100).toFixed(1) }));
