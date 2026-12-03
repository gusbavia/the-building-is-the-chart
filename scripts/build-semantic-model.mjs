// Builds the Power BI project (PBIP) from the CSVs in /data:
//   powerbi/MeridianResidences.pbip
//   powerbi/MeridianResidences.SemanticModel/   TMDL star schema, data embedded in each partition
//   powerbi/MeridianResidences.Report/          a starter report (PBIR-Legacy)
// The rows are written into the Power Query partitions as #table literals, so the model opens,
// refreshes and publishes with no data source, no gateway and no credentials.
//   node scripts/export-data.mjs && node scripts/build-semantic-model.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'data');
const NAME = 'MeridianResidences';
const OUT = path.join(ROOT, 'powerbi');
const SM = path.join(OUT, `${NAME}.SemanticModel`);
const RP = path.join(OUT, `${NAME}.Report`);

// Deterministic GUIDs: rebuilding the model does not churn every lineageTag in git.
const guid = key => {
  const h = crypto.createHash('sha1').update(`meridian-residences:${key}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h[16], 16) & 3) | 8).toString(16)}${h.slice(17, 20)}-${h.slice(20, 32)}`;
};
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s.replace(/\r?\n/g, '\r\n'), { encoding: 'utf8' }); }; // UTF-8, no BOM
const json = (p, o) => write(p, JSON.stringify(o, null, 2) + '\n');

// ---------------------------------------------------------------- CSV reader (quoted fields, no embedded newlines)
function readCsv(file) {
  const lines = fs.readFileSync(path.join(DATA, file), 'utf8').trim().split(/\r?\n/);
  const split = line => { const out = []; let cur = '', q = false; for (let i = 0; i < line.length; i++) { const c = line[i]; if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; } else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out; };
  const head = split(lines[0]);
  return { head, rows: lines.slice(1).map(split) };
}

// ---------------------------------------------------------------- schema
// type: int | text | bool | date | num. Options: hidden, key, sortBy, format, desc, summarize
const T = (name, file, desc, cols, extra = {}) => ({ name, file, desc, cols, ...extra });
const C = (name, type, opt = {}) => ({ name, type, ...opt });
const USD = '\\$#,0';

const TABLES = [
  T('dim_unit', 'dim_unit.csv', 'One row per home in Tower A: 28 floors x 6 positions (A to F) = 168 homes. Static attributes only; the status of each home lives in fact_unit_status.', [
    C('unit_id', 'int', { key: true, desc: 'Home number: floor x 100 + position (1 to 6). 1804 is floor 18, position D.' }),
    C('floor', 'int', { desc: 'Floor 1 to 28. Floors 26 to 28 are penthouses.' }),
    C('floor_band', 'text', { sortBy: 'floor_band_order', desc: 'Floor band used in the arrears summary: 1 to 9, 10 to 18, 19 to 25, 26 to 28 (penthouses).' }),
    C('floor_band_order', 'int', { hidden: true }),
    C('is_penthouse', 'bool'),
    C('position', 'text', { desc: 'Position on the floor, A to F, west to east. A and F are the corner 3-bed homes.' }),
    C('position_index', 'int', { hidden: true }),
    C('home_type', 'text', { desc: '1-bed, 2-bed or 3-bed.' }),
    C('tier', 'text', { desc: 'Residence or Penthouse.' }),
    C('area_m2', 'int', { format: '#,0', desc: 'Internal area in square metres.' }),
    C('monthly_fee_usd', 'int', { format: USD, desc: 'Monthly strata and service fee billed to the home, USD.' }),
    C('occupancy', 'text', { desc: 'Owner-occupied, Tenanted or Vacant (developer stock, not billed).' }),
    C('owner_name', 'text'),
    C('resident_name', 'text', { desc: 'Who lives there: the owner, the tenant, or "Vacant".' }),
    C('preferred_contact', 'text'),
    C('debit_day', 'int', { desc: 'Day of the month the fee is debited: the 1st or the 8th. Blank for vacant homes.' }),
  ]),
  T('dim_status', 'dim_status.csv', 'The four statuses a home can have on the facade, with the colours the page uses by day and by night.', [
    C('status_key', 'text', { key: true }),
    C('status_label', 'text', { sortBy: 'sort_order' }),
    C('sort_order', 'int', { hidden: true }),
    C('colour_day', 'text', { desc: 'Hex colour of the status on the light theme.' }),
    C('colour_night', 'text', { desc: 'Hex colour of the status on the dark (night) theme.' }),
  ]),
  T('dim_date', 'dim_date.csv', 'Calendar from 1 Dec 2025 to 31 Dec 2026. Marked as the date table.', [
    C('date', 'date', { key: true, format: 'Long Date' }),
    C('year', 'int', { summarize: 'none' }),
    C('month_number', 'int', { hidden: true }),
    C('month_name', 'text', { sortBy: 'month_number' }),
    C('month_short', 'text', { sortBy: 'month_number' }),
    C('year_month', 'text'),
    C('month_start', 'date', { format: 'Long Date' }),
    C('day_of_month', 'int', { summarize: 'none' }),
    C('is_billing_month', 'bool', { desc: 'True for the 12 billing months in fact_fee (Dec 2025 to Nov 2026).' }),
  ], { dateTable: true }),
  T('fact_unit_status', 'fact_unit_status.csv', 'Snapshot as of 5 Nov 2026, one row per home: its status, days overdue, ageing band and arrears. This is what lights each window on the tower.', [
    C('unit_id', 'int', { hidden: true }),
    C('as_of_date', 'date', { format: 'Long Date' }),
    C('status_key', 'text', { hidden: true, desc: 'Paid, Due (fee falls due on the 8 Nov debit run), Overdue, Vacant.' }),
    C('days_overdue', 'int', { desc: 'Days since the oldest unpaid fee fell due. 0 when nothing is overdue.' }),
    C('ageing_bucket', 'text', { sortBy: 'ageing_order', desc: '1 to 30 days, 31 to 60 days, 61 days and over. Blank when the home has no arrears.' }),
    C('ageing_order', 'int', { hidden: true }),
    C('arrears_usd', 'int', { format: USD, desc: 'Billed months past their due date and still unpaid, times the monthly fee.' }),
    C('months_unpaid', 'int'),
    C('last_paid_date', 'date', { format: 'Long Date' }),
    C('reminders_sent', 'int'),
  ]),
  T('fact_fee', 'fact_fee.csv', 'Billing history: one row per home per billing month, Dec 2025 to Nov 2026 (2,016 rows). Vacant homes appear as Not billed.', [
    C('unit_id', 'int', { hidden: true }),
    C('billing_month', 'date', { format: 'mmm yyyy' }),
    C('due_date', 'date', { format: 'Long Date' }),
    C('paid_date', 'date', { format: 'Long Date' }),
    C('outcome_key', 'text', { hidden: true }),
    C('outcome', 'text', { desc: 'On time, Late, Unpaid, Due (not yet late), Not billed.' }),
    C('days_late', 'int'),
    C('fee_billed_usd', 'int', { format: USD }),
    C('fee_paid_usd', 'int', { format: USD }),
    C('fee_outstanding_usd', 'int', { format: USD }),
    C('fee_not_yet_due_usd', 'int', { format: USD }),
  ]),
  T('fact_reminder', 'fact_reminder.csv', 'Every payment reminder sent this year: courtesy notices before the debit run, then the escalation ladder for overdue homes.', [
    C('unit_id', 'int', { hidden: true }),
    C('reminder_seq', 'int', { summarize: 'none' }),
    C('reminder_date', 'date', { format: 'Long Date' }),
    C('reminder_type', 'text'),
    C('channel', 'text'),
  ]),
  T('geo_shape', 'geo_shape.csv', 'Visual helper, not business data: the measured outline of every window (tower), apartment (section) and pane (ledger) on a 1600 x 900 page. Corners run clockwise from top left. Use it to draw the facade in Deneb, SVG or a custom app.', [
    C('unit_id', 'int', { hidden: true }),
    C('view', 'text', { desc: 'tower, section or ledger.' }),
    C('part', 'int', { summarize: 'none', desc: 'Pane number within the home (ledger has up to 4 panes per home; tower and section have 1).' }),
    ...['x1', 'y1', 'x2', 'y2', 'x3', 'y3', 'x4', 'y4', 'cx', 'cy'].map(n => C(n, 'num', { summarize: 'none', format: '0.00' })),
  ]),
];

const RELATIONSHIPS = [
  ['fact_unit_status', 'unit_id', 'dim_unit', 'unit_id'],
  ['fact_unit_status', 'status_key', 'dim_status', 'status_key'],
  ['fact_fee', 'unit_id', 'dim_unit', 'unit_id'],
  ['fact_fee', 'billing_month', 'dim_date', 'date'],
  ['fact_fee', 'paid_date', 'dim_date', 'date', false],
  ['fact_reminder', 'unit_id', 'dim_unit', 'unit_id'],
  ['fact_reminder', 'reminder_date', 'dim_date', 'date'],
  ['geo_shape', 'unit_id', 'dim_unit', 'unit_id'],
];

// ---------------------------------------------------------------- measures (home table: _Measures; Power BI Desktop rejects a table named "Measures")
const fee = cond => `CALCULATE (\n    SUMX ( fact_unit_status, RELATED ( dim_unit[monthly_fee_usd] ) ),\n    KEEPFILTERS ( ${cond} )\n)`;
const homes = cond => `CALCULATE ( [Homes], KEEPFILTERS ( ${cond} ) )`;
const M = (name, dax, format, folder, desc, extra = {}) => ({ name, dax, format, folder, desc, ...extra });
const MEASURES = [
  M('Homes', 'COUNTROWS ( fact_unit_status )', '#,0', '1. Homes', 'Homes in the current filter (one row per home in the 5 Nov snapshot).'),
  M('Paid Homes', homes('fact_unit_status[status_key] = "Paid"'), '#,0', '1. Homes', 'Homes whose November fee is settled.'),
  M('Due Homes', homes('fact_unit_status[status_key] = "Due"'), '#,0', '1. Homes', 'Homes whose November fee falls due on the 8 Nov debit run (due this week, not late yet).'),
  M('Overdue Homes', homes('fact_unit_status[status_key] = "Overdue"'), '#,0', '1. Homes', 'Homes with at least one billed month past due and unpaid.'),
  M('Vacant Homes', homes('fact_unit_status[status_key] = "Vacant"'), '#,0', '1. Homes', 'Developer stock, not billed.'),
  M('Occupied Homes', homes('fact_unit_status[status_key] <> "Vacant"'), '#,0', '1. Homes', 'Billed homes: everything that is not vacant.'),
  M('Owner-occupied Homes', homes('dim_unit[occupancy] = "Owner-occupied"'), '#,0', '1. Homes'),
  M('Tenanted Homes', homes('dim_unit[occupancy] = "Tenanted"'), '#,0', '1. Homes'),
  M('Fees Billed', fee('fact_unit_status[status_key] <> "Vacant"'), USD, '2. Collections', 'November fees billed: the monthly fee of every occupied home.'),
  M('Fees Collected', fee('fact_unit_status[status_key] = "Paid"'), USD, '2. Collections', 'November fees already paid.'),
  M('Collection Rate', 'DIVIDE ( [Fees Collected], [Fees Billed] )', '0.0%', '2. Collections', 'Share of November fees collected, by value. 89.7% for the whole tower.'),
  M('Fees Due This Week', fee('fact_unit_status[status_key] = "Due"'), USD, '2. Collections', 'November fees of the homes on the 8 Nov debit run.'),
  M('Arrears', 'SUM ( fact_unit_status[arrears_usd] )', USD, '3. Arrears', 'Billed months past their due date and still unpaid, in USD. USD 28,760 for the whole tower.'),
  M('Arrears Share', 'DIVIDE (\n    [Arrears],\n    CALCULATE ( [Arrears], REMOVEFILTERS ( fact_unit_status[ageing_bucket], fact_unit_status[ageing_order] ) )\n)', '0.0%', '3. Arrears', 'Share of total arrears, for example by ageing band.'),
  M('Oldest Days Overdue', 'MAX ( fact_unit_status[days_overdue] )', '#,0', '3. Arrears', 'Days since the oldest unpaid fee fell due.'),
  M('Homes Past 60 Days', homes('fact_unit_status[ageing_order] = 3'), '#,0', '3. Arrears'),
  M('Arrears Past 60 Days', 'CALCULATE ( [Arrears], KEEPFILTERS ( fact_unit_status[ageing_order] = 3 ) )', USD, '3. Arrears'),
  M('Floors With Arrears', 'COUNTROWS (\n    SUMMARIZE ( FILTER ( fact_unit_status, fact_unit_status[arrears_usd] > 0 ), dim_unit[floor] )\n)', '#,0', '3. Arrears'),
  M('Reminders Sent', 'COUNTROWS ( fact_reminder )', '#,0', '4. History'),
  M('Months On Time', 'CALCULATE ( COUNTROWS ( fact_fee ), KEEPFILTERS ( fact_fee[outcome_key] = "ontime" ) )', '#,0', '4. History'),
  M('Months Late', 'CALCULATE ( COUNTROWS ( fact_fee ), KEEPFILTERS ( fact_fee[outcome_key] = "late" ) )', '#,0', '4. History'),
  M('Months Unpaid', 'CALCULATE ( COUNTROWS ( fact_fee ), KEEPFILTERS ( fact_fee[outcome_key] = "unpaid" ) )', '#,0', '4. History'),
  M('On-time Rate', 'DIVIDE ( [Months On Time], [Months On Time] + [Months Late] + [Months Unpaid] )', '0.0%', '4. History', 'Share of settled or overdue billing months that were paid on time.'),
  M('Fees Paid', 'SUM ( fact_fee[fee_paid_usd] )', USD, '4. History', 'Fees paid over the 12 billing months.'),
  M('Headline', 'VAR n = COALESCE ( [Overdue Homes], 0 )\nVAR w =\n    SWITCH (\n        n,\n        0, "No", 1, "One", 2, "Two", 3, "Three", 4, "Four", 5, "Five", 6, "Six",\n        7, "Seven", 8, "Eight", 9, "Nine", 10, "Ten", 11, "Eleven", 12, "Twelve",\n        FORMAT ( n, "0" )\n    )\nRETURN\n    w & IF ( n = 1, " home is overdue; ", " homes are overdue; " )\n        & "USD " & FORMAT ( COALESCE ( [Arrears], 0 ), "#,0" ) & " is in arrears."', null, '5. Text', 'The sentence that heads the tower view, written from the data.'),
  M('Lead', 'FORMAT ( [Collection Rate], "0.0%" ) & " of November fees collected by value; "\n    & FORMAT ( COALESCE ( [Due Homes], 0 ), "0" ) & " homes fall due this week."', null, '5. Text'),
  M('Status Colour', 'IF (\n    HASONEVALUE ( dim_unit[unit_id] ),\n    MAXX ( fact_unit_status, RELATED ( dim_status[colour_night] ) )\n)', null, '6. Visual helpers', 'Night colour of the status of a single home, for conditional formatting.'),
  M('Floor Dots SVG', 'VAR dots =\n    ADDCOLUMNS (\n        VALUES ( dim_unit[position_index] ),\n        "@c", CALCULATE ( MAXX ( fact_unit_status, RELATED ( dim_status[colour_night] ) ) )\n    )\nVAR circles =\n    CONCATENATEX (\n        dots,\n        "<circle cx=\'" & ( dim_unit[position_index] * 18 - 8 ) & "\' cy=\'9\' r=\'5.5\' fill=\'" & SUBSTITUTE ( [@c], "#", "%23" ) & "\'/>",\n        "",\n        dim_unit[position_index], ASC\n    )\nRETURN\n    IF (\n        HASONEVALUE ( dim_unit[floor] ),\n        "data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'110\' height=\'18\'>" & circles & "</svg>"\n    )', null, '6. Visual helpers', 'Six status dots for one floor, as an SVG image. Put it in a table by dim_unit[floor] with the image size at 110 x 18.', { dataCategory: 'ImageUrl' }),
  M('Unit Record JSON', fs.readFileSync(path.join(ROOT, 'scripts', 'dax', 'unit-record-json.dax'), 'utf8').replace(/\r/g, '').trim(), null, '7. Visual feed',
    'One home as a JSON object (attributes, November status, 12 billing months, reminders). Feeds the Meridian Residences tower visual, with dim_unit[unit_id].'),
];

// ---------------------------------------------------------------- TMDL writers
const q = n => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(n) ? n : `'${n.replace(/'/g, "''")}'`);
const dataType = { int: 'int64', text: 'string', bool: 'boolean', date: 'dateTime', num: 'double' };
const mType = { int: 'Int64.Type', text: 'Text.Type', bool: 'Logical.Type', date: 'Date.Type', num: 'Number.Type' };
const mVal = (type, v) => {
  if (v === '' || v === undefined) return 'null';
  if (type === 'int' || type === 'num') return String(+v);
  if (type === 'bool') return v === 'true' ? 'true' : 'false';
  if (type === 'date') { const [y, m, d] = v.split('-').map(Number); return `#date(${y}, ${m}, ${d})`; }
  return `"${v.replace(/"/g, '""')}"`;
};
const desc = (s, tabs) => (s ? `${'\t'.repeat(tabs)}/// ${s}\n` : '');

function tableTmdl(t) {
  const { head, rows } = readCsv(t.file);
  const missing = t.cols.filter(c => !head.includes(c.name)).map(c => c.name);
  if (missing.length) throw new Error(`${t.file} is missing ${missing.join(', ')}`);
  const idx = t.cols.map(c => head.indexOf(c.name));
  let s = desc(t.desc, 0) + `table ${t.name}\n\tlineageTag: ${guid(`t:${t.name}`)}\n`;
  if (t.dateTable) s += '\tdataCategory: Time\n';
  s += '\n';
  for (const c of t.cols) {
    s += desc(c.desc, 1) + `\tcolumn ${q(c.name)}\n\t\tdataType: ${dataType[c.type]}\n`;
    if (c.key && t.dateTable) s += '\t\tisKey\n';
    if (c.hidden) s += '\t\tisHidden\n';
    if (c.format) s += `\t\tformatString: ${c.format}\n`;
    // Only money and area add up; days, counts, floors and coordinates never sum by accident.
    const summarize = c.summarize || (c.format === USD || c.name === 'area_m2' ? 'sum' : 'none');
    s += `\t\tlineageTag: ${guid(`c:${t.name}.${c.name}`)}\n\t\tsummarizeBy: ${summarize}\n\t\tsourceColumn: ${c.name}\n`;
    if (c.sortBy) s += `\t\tsortByColumn: ${q(c.sortBy)}\n`;
    s += '\n\t\tannotation SummarizationSetBy = Automatic\n';
    if (c.type === 'date') s += '\n\t\tannotation UnderlyingDateTimeDataType = Date\n';
    s += '\n';
  }
  const typeLine = `type table [${t.cols.map(c => `${q(c.name).replace(/'/g, '')} = ${mType[c.type]}`).join(', ')}]`;
  const body = rows.map(r => `{${idx.map((i, k) => mVal(t.cols[k].type, r[i])).join(', ')}}`);
  s += `\tpartition ${t.name} = m\n\t\tmode: import\n\t\tsource =\n`;
  s += '\t\t\t\tlet\n\t\t\t\t    // Fictional rows, generated from seed 1630 by scripts/export-data.mjs (same data as /data/' + t.file + ')\n';
  s += `\t\t\t\t    Source = #table(\n\t\t\t\t        ${typeLine},\n\t\t\t\t        {\n`;
  s += body.map((b, i) => `\t\t\t\t            ${b}${i < body.length - 1 ? ',' : ''}`).join('\n') + '\n';
  s += '\t\t\t\t        }\n\t\t\t\t    )\n\t\t\t\tin\n\t\t\t\t    Source\n\n';
  s += '\tannotation PBI_ResultType = Table\n\n\tannotation PBI_NavigationStepName = Navigation\n';
  return s;
}

function measuresTmdl() {
  let s = '/// Every figure on the page, defined once. Display folders follow the reading order of the dashboard.\n';
  s += `table _Measures\n\tlineageTag: ${guid('t:_Measures')}\n\n`;
  for (const m of MEASURES) {
    s += desc(m.desc, 1);
    const lines = m.dax.split('\n');
    s += lines.length === 1 ? `\tmeasure ${q(m.name)} = ${m.dax}\n` : `\tmeasure ${q(m.name)} =\n${lines.map(l => `\t\t\t${l}`).join('\n')}\n`;
    if (m.format) s += `\t\tformatString: ${m.format}\n`;
    if (m.dataCategory) s += `\t\tdataCategory: ${m.dataCategory}\n`;
    s += `\t\tdisplayFolder: ${m.folder}\n\t\tlineageTag: ${guid(`m:${m.name}`)}\n\n`;
  }
  s += `\tcolumn Value\n\t\tdataType: string\n\t\tisHidden\n\t\tlineageTag: ${guid('c:_Measures.Value')}\n\t\tsummarizeBy: none\n\t\tsourceColumn: Value\n\n\t\tannotation SummarizationSetBy = Automatic\n\n`;
  s += '\tpartition _Measures = m\n\t\tmode: import\n\t\tsource =\n\t\t\t\tlet\n\t\t\t\t    Source = #table(type table [Value = Text.Type], {})\n\t\t\t\tin\n\t\t\t\t    Source\n\n';
  s += '\tannotation PBI_ResultType = Table\n';
  return s;
}

// ---------------------------------------------------------------- write the semantic model
// The semantic model is always rebuilt from the CSVs. The report is only scaffolded once:
// after the first save, Power BI Desktop owns it (it converts it to the PBIR folder format).
fs.rmSync(path.join(SM, 'definition'), { recursive: true, force: true });
const scaffoldReport = !fs.existsSync(RP);
const DEF = path.join(SM, 'definition');
const order = [...TABLES.map(t => t.name), '_Measures'];

write(path.join(DEF, 'database.tmdl'), 'database\n\tcompatibilityLevel: 1600\n');
write(path.join(DEF, 'model.tmdl'),
  'model Model\n\tculture: en-US\n\tdefaultPowerBIDataSourceVersion: powerBI_V3\n\tdiscourageImplicitMeasures\n\tsourceQueryCulture: en-US\n\tdataAccessOptions\n\t\tlegacyRedirects\n\t\treturnErrorValuesAsNull\n\n' +
  `annotation PBI_QueryOrder = ${JSON.stringify(order)}\n\nannotation __PBI_TimeIntelligenceEnabled = 0\n\nannotation PBI_ProTooling = ["DevMode"]\n\n` +
  order.map(n => `ref table ${n}`).join('\n') + '\n');
write(path.join(DEF, 'relationships.tmdl'), RELATIONSHIPS.map(([ft, fc, tt, tc, active = true]) =>
  `relationship ${guid(`r:${ft}.${fc}->${tt}.${tc}`)}\n${active ? '' : '\tisActive: false\n'}\tfromColumn: ${ft}.${fc}\n\ttoColumn: ${tt}.${tc}\n`).join('\n'));
for (const t of TABLES) write(path.join(DEF, 'tables', `${t.name}.tmdl`), tableTmdl(t));
write(path.join(DEF, 'tables', '_Measures.tmdl'), measuresTmdl());

json(path.join(SM, 'definition.pbism'), { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/definitionProperties/1.0.0/schema.json', version: '4.2', settings: {} });
json(path.join(SM, '.platform'), { $schema: 'https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json', metadata: { type: 'SemanticModel', displayName: 'Meridian Residences' }, config: { version: '2.0', logicalId: guid('item:semanticmodel') } });

// ---------------------------------------------------------------- starter report (PBIR-Legacy): one blank 1600 x 900 page, written once
if (scaffoldReport) {
const THEME = 'CY26SU02';
const themeSrc = path.join(ROOT, 'scripts', 'pbi', `${THEME}.json`);
fs.mkdirSync(path.join(RP, 'StaticResources', 'SharedResources', 'BaseThemes'), { recursive: true });
fs.copyFileSync(themeSrc, path.join(RP, 'StaticResources', 'SharedResources', 'BaseThemes', `${THEME}.json`));
json(path.join(RP, 'definition.pbir'), { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json', version: '4.0', datasetReference: { byPath: { path: `../${NAME}.SemanticModel` } } });
json(path.join(RP, '.platform'), { $schema: 'https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json', metadata: { type: 'Report', displayName: 'Meridian Residences' }, config: { version: '2.0', logicalId: guid('item:report') } });
const reportConfig = { version: '5.59', themeCollection: { baseTheme: { name: THEME, version: '5.65', type: 2 } }, activeSectionIndex: 0, defaultDrillFilterOtherVisuals: true, settings: { useStylableVisualContainerHeader: true, exportDataMode: 1 } };
json(path.join(RP, 'report.json'), {
  config: JSON.stringify(reportConfig),
  layoutOptimization: 0,
  resourcePackages: [{ resourcePackage: { disabled: false, items: [{ name: THEME, path: `BaseThemes/${THEME}.json`, type: 202 }], name: 'SharedResources', type: 2 } }],
  sections: [{ config: '{}', displayName: 'Tower', displayOption: 1, filters: '[]', height: 900, name: 'a0c1d2e3f4a5b6c7d8e9', ordinal: 0, visualContainers: [], width: 1600 }],
});
json(path.join(OUT, `${NAME}.pbip`), { $schema: 'https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json', version: '1.0', artifacts: [{ report: { path: `${NAME}.Report` } }], settings: { enableAutoRecovery: true } });
}
write(path.join(OUT, '.gitignore'), '**/.pbi/localSettings.json\n**/.pbi/cache.abf\n');

// ---------------------------------------------------------------- report
const count = d => fs.readdirSync(d, { recursive: true }).length;
console.log(`semantic model: ${TABLES.length + 1} tables, ${RELATIONSHIPS.length} relationships, ${MEASURES.length} measures`);
console.log(`files: ${count(SM)} in ${path.basename(SM)}, ${count(RP)} in ${path.basename(RP)}`);
