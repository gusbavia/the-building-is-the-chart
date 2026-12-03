/* Meridian Residences · Tower A
   FICTIONAL data for a portfolio study, generated from a fixed seed.
   28 floors x 6 homes (A to F) = 168 units. "Today" is 5 Nov 2026.
   Every figure on the page is computed from UNITS; nothing is typed in by hand.

   This module has no DOM code, so the same seed runs in the browser and in Node
   (scripts/export-data.mjs writes the CSVs used by the Power BI model). */

export const TODAY = new Date(Date.UTC(2026, 10, 5));
export const DAY = 86400000;
export const FLOORS = 28;
export const POS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const SEED = 1630;

/** The 12 billing months shown in the payment history: Dec 2025 to Nov 2026. */
export const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2025, 11 + i, 1)));

/** mulberry32: a small, fast, seedable PRNG. Same seed, same tower, every time. */
export function mulberry32(seed) {
  let s = seed;
  return () => {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ['Amara', 'Kenji', 'Sofia', 'Mateo', 'Priya', 'Lars', 'Ines', 'Tomasz', 'Yara', 'Diego', 'Hana', 'Oluwaseun', 'Freya', 'Rafael', 'Mei', 'Arjun', 'Leila', 'Nikolai', 'Chiara', 'Kwame', 'Ingrid', 'Hamid', 'Aiko', 'Lucas', 'Zainab', 'Pablo', 'Elif', 'Dmitri', 'Noor', 'Sven', 'Malia', 'Tariq', 'Camille', 'Joon', 'Ayesha', 'Florian', 'Thandiwe', 'Marco', 'Saoirse', 'Hiroshi', 'Valentina', 'Emeka', 'Astrid', 'Omar', 'Lucia', 'Ravi', 'Margot', 'Kofi', 'Annika', 'Beatriz', 'Felix', 'Imani', 'Teodor', 'Rania', 'Callum', 'Yusuf', 'Paloma', 'Anika', 'Mika', 'Esther', 'Bilal', 'Clara', 'Rohan', 'Selin', 'Hugo', 'Adaeze', 'Maren', 'Idris', 'Noemi', 'Wen', 'Jonas', 'Farah', 'Ilse', 'Darius', 'Keiko', 'Mirela', 'Santiago', 'Aditi', 'Elias', 'Nadia'];
const LAST = ['Adeyemi', 'Tanaka', 'Haddad', 'Novak', 'Fernandes', 'Castellano', 'Nakamura', 'Bergstrom', 'Rahman', 'Kowalski', 'Ibarra', 'Achterberg', 'Mensah', 'Petrov', 'Delacroix', 'Sorensen', 'Varga', 'Oyelaran', 'Takahashi', 'Quintero', 'Halvorsen', 'Abiodun', 'Marchetti', 'Szabo', 'Kaur', 'Ferreira', 'Lindgren', 'Okonkwo', 'Duarte', 'Esposito', 'Nair', 'Holloway', 'Laurent', 'Kimura', 'Bianchi', 'Asante', 'Vasquez', 'Engstrom', 'Rossi', 'Iyer', 'Brennan', 'Moretti', 'Aziz', 'Fontaine', 'Ward', 'Ogunleye', 'Sato', 'Dahl', 'Khoury', 'Lopes', 'Mbatha', 'Ahn', 'Volkov', 'Ruiz', 'Hartmann', 'Sefton', 'Banerjee', 'Costa', 'Yilmaz', 'Mwangi', 'Leclerc', 'Pereira', 'Nordin', 'Chowdhury', 'Alvarez', 'Keller', 'Osei', 'Ishikawa', 'Galli', 'Rasmussen', 'Kapoor', 'Morales', 'Weiss', 'Lindahl', 'Okoro', 'Serrano', 'Hakimi', 'Strand', 'Vidal', 'Mehta'];

/** Position on the floor decides the home: the two ends are the large corner homes. */
export const TYPE = { A: '3-bed', B: '2-bed', C: '1-bed', D: '1-bed', E: '2-bed', F: '3-bed' };
export const AREA = { A: 132, B: 88, C: 61, D: 59, E: 86, F: 136 };
const CONTACT = ['Email', 'Email', 'Email', 'SMS', 'SMS', 'Phone', 'WhatsApp', 'Post'];

/**
 * Build the 168 units. The ORDER of random draws matters: change it and the tower changes.
 * Status rules, in plain words:
 *  - 6 homes on floor 9 or above are developer stock (Vacant, not billed).
 *  - 9 occupied homes on floors 3 to 25 are Overdue, with 0 to 3 extra months unpaid.
 *  - 14 paid homes (mostly tenanted) are Due: their November fee falls on the 8 Nov debit run.
 *  - Everyone else is Paid. Arrears = unpaid billed months x the monthly fee.
 */
export function buildUnits(seed = SEED) {
  const rnd = mulberry32(seed);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const used = new Set();
  const person = () => { for (;;) { const n = `${pick(FIRST)} ${pick(LAST)}`; if (!used.has(n)) { used.add(n); return n; } } };

  const list = [];
  for (let f = 1; f <= FLOORS; f++) {
    POS.forEach((p, i) => {
      const pent = f >= 26;
      const area = Math.round(AREA[p] * (pent ? 1.14 : 1));
      const fee = Math.round(AREA[p] * 15.5 * (1 + 0.009 * (f - 1)) * (pent ? 1.35 : 1) / 5) * 5;
      list.push({
        id: String(f * 100 + i + 1), floor: f, pos: p, idx: i, type: TYPE[p], tier: pent ? 'Penthouse' : 'Residence', area, fee,
        dueDay: 1, occ: 'Owner-occupied', owner: '', resident: '', contact: pick(CONTACT), status: 'Paid', daysOver: 0, arrears: 0,
        hist: [], reminders: [], lastPaid: null, risk: rnd(),
      });
    });
  }

  const vacant = shuffle(list.filter(u => u.floor >= 9)).slice(0, 6);
  vacant.forEach(u => { u.occ = 'Vacant'; u.status = 'Vacant'; u.owner = 'Meridian Residences (developer stock)'; u.resident = ''; u.contact = 'Sales office'; });

  const occ = list.filter(u => u.occ !== 'Vacant');
  occ.forEach(u => {
    u.occ = rnd() < (u.type === '3-bed' ? 0.72 : u.type === '2-bed' ? 0.55 : 0.36) ? 'Owner-occupied' : 'Tenanted';
    u.owner = person(); u.resident = u.occ === 'Tenanted' ? person() : u.owner; u.dueDay = rnd() < 0.24 ? 8 : 1;
  });

  const PROFILES = [[1, 0], [1, 0], [8, 1], [1, 1], [1, 1], [8, 2], [1, 2], [8, 3], [1, 3]]; // [debit day, extra months unpaid]
  const over = shuffle(occ.filter(u => u.floor >= 3 && u.floor <= 25)).slice(0, 9).sort((a, b) => a.risk - b.risk);
  over.forEach((u, k) => { const [dd, back] = PROFILES[k]; u.dueDay = dd; u.status = 'Overdue'; u.back = back; });

  const pool = occ.filter(u => u.status === 'Paid' && u.type !== '3-bed' && u.floor <= 25);
  const due = shuffle(pool.filter(u => u.occ === 'Tenanted')).slice(0, 11).concat(shuffle(pool.filter(u => u.occ !== 'Tenanted')).slice(0, 3));
  due.forEach(u => { u.dueDay = 8; u.status = 'Due'; });

  list.forEach(u => {
    if (u.occ === 'Vacant') { u.hist = MONTHS.map(m => ({ m, s: 'none' })); return; }
    const lateP = u.status === 'Overdue' ? 0.45 : 0.04 + u.risk * 0.16;
    u.hist = MONTHS.map((m, k) => {
      const dueAt = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), u.dueDay));
      if (u.status === 'Overdue' && k >= 11 - u.back) return { m, s: dueAt > TODAY ? 'due' : 'unpaid', dueAt };
      if (k === 11 && u.status === 'Due') return { m, s: 'due', dueAt };
      const late = rnd() < lateP ? 1 + Math.floor(rnd() * (u.status === 'Overdue' ? 26 : 14)) : 0;
      const paidAt = new Date(dueAt.getTime() + (late ? late : -Math.floor(rnd() * 3)) * DAY);
      if (k === 11 && paidAt > TODAY) return { m, s: 'ontime', dueAt, paidAt: new Date(Math.min(TODAY.getTime() - DAY, dueAt.getTime())) };
      return { m, s: late ? 'late' : 'ontime', late, dueAt, paidAt };
    });
    const paid = u.hist.filter(h => h.paidAt);
    u.lastPaid = paid.length ? paid[paid.length - 1].paidAt : null;
    const unpaid = u.hist.filter(h => h.s === 'unpaid');
    u.arrears = unpaid.length * u.fee;
    if (unpaid.length) u.daysOver = Math.round((TODAY - unpaid[0].dueAt) / DAY);
    const ch = u.contact === 'Post' ? 'Letter' : u.contact === 'Phone' ? 'Call' : u.contact;
    if (u.status === 'Due') u.reminders.push({ d: new Date(Date.UTC(2026, 10, 1)), t: 'Courtesy notice', ch });
    if (unpaid.length) {
      const d0 = unpaid[0].dueAt.getTime();
      [[3, 'Friendly reminder', ch], [14, 'Second notice', ch], [30, 'Formal notice', 'Letter'], [60, 'Final notice', 'Letter'], [75, 'Payment plan call', 'Call']]
        .forEach(([off, t, c]) => { const d = new Date(d0 + off * DAY); if (d <= TODAY) u.reminders.push({ d, t, ch: c }); });
    }
  });
  return list;
}

export const UNITS = buildUnits();
export const UMAP = Object.fromEntries(UNITS.map(u => [u.id, u]));
export const byFloor = f => UNITS.filter(u => u.floor === f);
