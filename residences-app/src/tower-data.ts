import type { SemanticModelQueryResult } from "@microsoft/rayfin-connector-fabric-semanticmodel";

type Table = Extract<SemanticModelQueryResult, { status: "success" }>["table"];
type Row = Record<string, unknown>;

export function rows(table: Table): Row[] {
    return table.rows.map(values => Object.fromEntries(table.columns.map((column, index) => [column.name, values[index]])));
}

function num(row: Row, name: string): number {
    const value = row[name];
    if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(`Invalid or missing ${name} in model result`);
    return value;
}
function text(row: Row, name: string): string {
    const value = row[name];
    if (typeof value !== "string") throw new Error(`Invalid or missing ${name} in model result`);
    return value;
}
function optionalNum(row: Row, name: string): number | null {
    return row[name] == null ? null : num(row, name);
}
export type Home = { id: number; floor: number; position: string; type: string; resident: string; fee: number; status: string; label: string; day: string; night: string; days: number; arrears: number };
export type Shape = { id: number; x1: number; y1: number; x2: number; y2: number; x3: number; y3: number; x4: number; y4: number };
export type Summary = { floor: number | null; total: boolean; headline: string; lead: string; rate: number | null; collected: number | null; billed: number | null; arrears: number | null; overdue: number | null; oldest: number | null; due: number | null; feesDue: number | null; vacant: number | null; occupied: number | null; owner: number | null; tenanted: number | null; paid: number | null };
export type Payment = { id: number; month: string; key: string; outcome: string; days: number | null };

export function readHomes(table: Table): Home[] {
    return rows(table).map(r => ({ id: num(r, "[UnitId]"), floor: num(r, "[Floor]"), position: text(r, "[Position]"), type: text(r, "[HomeType]"), resident: text(r, "[Resident]"), fee: num(r, "[MonthlyFee]"), status: text(r, "[Status]"), label: text(r, "[StatusLabel]"), day: text(r, "[ColourDay]"), night: text(r, "[ColourNight]"), days: num(r, "[DaysOverdue]"), arrears: num(r, "[Arrears]") }));
}
export function readShapes(table: Table): Shape[] {
    return rows(table).map(r => ({ id: num(r, "[UnitId]"), x1: num(r, "[X1]"), y1: num(r, "[Y1]"), x2: num(r, "[X2]"), y2: num(r, "[Y2]"), x3: num(r, "[X3]"), y3: num(r, "[Y3]"), x4: num(r, "[X4]"), y4: num(r, "[Y4]") }));
}
export function readSummary(table: Table): Summary[] {
    return rows(table).map(r => ({ floor: optionalNum(r, "dim_unit[floor]"), total: r["[IsTotal]"] === true, headline: text(r, "[Headline]"), lead: text(r, "[Lead]"), rate: optionalNum(r, "[CollectionRate]"), collected: optionalNum(r, "[FeesCollected]"), billed: optionalNum(r, "[FeesBilled]"), arrears: optionalNum(r, "[Arrears]"), overdue: optionalNum(r, "[OverdueHomes]"), oldest: optionalNum(r, "[OldestDays]"), due: optionalNum(r, "[DueHomes]"), feesDue: optionalNum(r, "[FeesDue]"), vacant: optionalNum(r, "[VacantHomes]"), occupied: optionalNum(r, "[OccupiedHomes]"), owner: optionalNum(r, "[OwnerHomes]"), tenanted: optionalNum(r, "[TenantedHomes]"), paid: optionalNum(r, "[PaidHomes]") }));
}
export function readHistory(table: Table): Payment[] {
    return rows(table).map(r => ({ id: num(r, "[UnitId]"), month: text(r, "[Month]"), key: text(r, "[OutcomeKey]"), outcome: text(r, "[Outcome]"), days: optionalNum(r, "[DaysLate]") }));
}
export const usd = (n: number | null) => n === null ? "—" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
export const percent = (n: number | null) => n === null ? "—" : new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);
