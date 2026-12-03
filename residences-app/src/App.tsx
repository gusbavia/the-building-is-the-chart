import { useMemo, useState } from "react";
import { Moon, Sun, X } from "lucide-react";
import { useThemeContext } from "./hooks/theme.context";
import { useSemanticModelQuery } from "./hooks/use-semantic-model-query";
import { TowerScene } from "./components/tower-scene";
import { connection, homes as homesQuery, geometry as geometryQuery, summary as summaryQuery, history as historyQuery } from "./queries/tower";
import { readHomes, readShapes, readSummary, readHistory, usd, percent, type Home } from "./tower-data";

const statuses = ["Paid", "Due", "Overdue", "Vacant"] as const;
const statusNames: Record<string, string> = { Paid: "Paid", Due: "Due this week", Overdue: "Overdue", Vacant: "Vacant" };
const count = (value: number | null | undefined) => value == null ? "0" : value.toLocaleString("en-US");

function App() {
    const { isDark, toggleTheme } = useThemeContext();
    const homeResult = useSemanticModelQuery({ connection, query: homesQuery });
    const shapeResult = useSemanticModelQuery({ connection, query: geometryQuery });
    const summaryResult = useSemanticModelQuery({ connection, query: summaryQuery });
    const historyResult = useSemanticModelQuery({ connection, query: historyQuery });
    const homes = useMemo(() => homeResult.data?.status === "success" ? readHomes(homeResult.data.table) : [], [homeResult.data]);
    const shapes = useMemo(() => shapeResult.data?.status === "success" ? readShapes(shapeResult.data.table) : [], [shapeResult.data]);
    const summaries = useMemo(() => summaryResult.data?.status === "success" ? readSummary(summaryResult.data.table) : [], [summaryResult.data]);
    const payments = useMemo(() => historyResult.data?.status === "success" ? readHistory(historyResult.data.table) : [], [historyResult.data]);
    const [status, setStatus] = useState<string | null>(null);
    const [range, setRange] = useState("all");
    const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);
    const [hoveredId, setHoveredId] = useState<number | null>(null);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const floorRange: [number, number] = useMemo(() => range === "low" ? [1, 9] : range === "middle" ? [10, 18] : range === "high" ? [19, 25] : range === "penthouse" ? [26, 28] : [1, 28], [range]);
    const total = summaries.find(row => row.total);
    const selected = homes.find(home => home.id === selectedId);
    const hovered = homes.find(home => home.id === hoveredId);
    const isMatch = (home: Home) => (!status || home.status === status) && home.floor >= floorRange[0] && home.floor <= floorRange[1];
    const homeError = homeResult.error?.message;
    const shapeError = shapeResult.error?.message;
    const summaryError = summaryResult.error?.message;
    const historyError = historyResult.error?.message;
    const colour = (home: Home) => isDark ? home.night : home.day;

    return (
        <main className="stage" aria-label="Meridian Residences, Tower A, units control">
            <div className="scene" role="img" aria-label="Tower A, south elevation">
                <div className="scene-inner">
                    {homes.length > 0 && shapes.length > 0 && <TowerScene homes={homes} shapes={shapes} dark={isDark} status={status} floorRange={floorRange} hoveredFloor={hoveredFloor} hoveredHome={hoveredId} onHover={setHoveredId} onSelect={setSelectedId} />}
                </div>
                {(shapeError || homeError) && <p className="scene-error" role="alert">Window data: {shapeError || homeError}</p>}
                {!shapeError && shapeResult.data?.status === "success" && !shapes.length && <p className="scene-error">No tower window geometry available.</p>}
            </div>
            <header className="top">
                <div className="brand"><h1>Meridian Residences</h1><p className="small-caps">Tower A · Units control · 5 Nov 2026</p></div>
                <nav className="crumbs" aria-label="Breadcrumb"><span>Meridian Residences</span><span aria-hidden="true">/</span><strong>Tower</strong></nav>
                <div className="top-actions"><span className="current-view">Tower</span><button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={isDark ? "Switch to day theme" : "Switch to night theme"}>{isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}{isDark ? "Day" : "Night"}</button></div>
            </header>
            <section className="panel left-panel" aria-label="November collections">
                <div className="panel-heading small-caps"><span>Exhibit 1 · November collections</span><span>5 Nov 2026</span></div>
                {summaryResult.isLoading && !total ? <p className="register-empty">Loading collections…</p> : summaryError ? <p className="register-empty" role="alert">Collections: {summaryError}</p> : !total ? <p className="register-empty">No collection summary available.</p> : <>
                    <h2>{total.headline}</h2><p className="lead">{total.lead}</p>
                    <dl className="key-values">
                        <div><dt>Collected, by value<small>{usd(total.collected)} of {usd(total.billed)} billed</small></dt><dd className="big">{percent(total.rate)}</dd></div>
                        <div><dt>Arrears<small>{count(total.overdue)} homes past due</small></dt><dd className="big">{usd(total.arrears)}</dd></div>
                        <div><dt>Overdue</dt><dd><small>oldest {count(total.oldest)} days</small> {count(total.overdue)}</dd></div>
                        <div><dt>Due this week</dt><dd><small>{usd(total.feesDue)}</small> {count(total.due)}</dd></div>
                        <div><dt>Vacant</dt><dd><small>not billed</small> {count(total.vacant)}</dd></div>
                        <div><dt>Occupied</dt><dd><small>{count(total.owner)} owner · {count(total.tenanted)} tenanted</small> {count(total.occupied)}</dd></div>
                    </dl>
                    <div className="takeaways"><span className="small-caps">Key takeaways</span><ol><li>{count(total.overdue)} homes are overdue, with {usd(total.arrears)} in arrears.</li><li>{count(total.due)} homes have {usd(total.feesDue)} due this week.</li><li>{count(total.vacant)} homes are vacant and not billed.</li></ol></div>
                </>}
            </section>
            <section className="panel right-panel" aria-label="Floor register">
                <div className="panel-heading small-caps"><span>Floor register</span><span>Nov fees</span></div>
                <div className="register-head small-caps"><span>Fl.</span><span>Homes A to F</span><span>Open</span><span>Coll.</span></div>
                {(homeResult.isLoading || summaryResult.isLoading) && !homes.length ? <p className="register-empty">Loading floors…</p> : homeError || summaryError ? <p className="register-empty" role="alert">{homeError || summaryError}</p> : !homes.length ? <p className="register-empty">No homes available.</p> :
                    <div className="register">{summaries.filter(row => !row.total && row.floor !== null).sort((a, b) => (b.floor ?? 0) - (a.floor ?? 0)).map(row => {
                        const floorHomes = homes.filter(home => home.floor === row.floor).sort((a, b) => a.position.localeCompare(b.position));
                        const open = [row.overdue ? `${row.overdue} overdue` : "", row.due ? `${row.due} due` : "", row.vacant ? `${row.vacant} vacant` : ""].filter(Boolean).join(" · ") || "all paid";
                        return <div key={row.floor} className="floor-row" onPointerEnter={() => setHoveredFloor(row.floor)} onPointerLeave={() => { setHoveredFloor(null); setHoveredId(null); }}>
                            <span className="floor-number">{row.floor}{(row.floor ?? 0) >= 26 && <small> PH</small>}</span>
                            <span className="floor-dots">{floorHomes.map(home => <button key={home.id} className={`home-dot${isMatch(home) ? "" : " dimmed"}`} style={{ backgroundColor: colour(home) }} aria-label={`Unit ${home.id}, ${home.resident}, ${home.label}`} onPointerEnter={() => setHoveredId(home.id)} onFocus={() => { setHoveredId(home.id); setHoveredFloor(home.floor); }} onBlur={() => { setHoveredId(null); setHoveredFloor(null); }} onClick={() => setSelectedId(home.id)} />)}</span>
                            <span className="floor-open">{open}</span><span className="floor-rate">{percent(row.rate)}</span>
                        </div>;
                    })}</div>}
            </section>
            <p className="caption"><i>Exhibit 1.</i> Tower A, south face. Each window is one home, lit by its November fee status.<span>Source: collections ledger, 5 Nov 2026</span></p>
            {hovered && !selected && <div className="home-tooltip" role="tooltip"><strong>Unit {hovered.id} · Floor {hovered.floor}</strong><span>{hovered.resident} · {hovered.type}</span><span>{hovered.label} · {hovered.days} days overdue</span><span>Arrears {usd(hovered.arrears)} · Fee {usd(hovered.fee)}</span></div>}
            <footer className="bar">
                <span className="small-caps">November status</span>
                <div className="legend" aria-label="Filter by status">{statuses.map(key => {
                    const sample = homes.find(home => home.status === key);
                    const value = key === "Paid" ? total?.paid : key === "Due" ? total?.due : key === "Overdue" ? total?.overdue : total?.vacant;
                    return <button key={key} type="button" aria-pressed={status === key} disabled={!total} onClick={() => setStatus(status === key ? null : key)}><i className="dot" style={{ backgroundColor: sample ? colour(sample) : undefined }} />{statusNames[key]} <b>{value == null ? "—" : count(value)}</b></button>;
                })}</div>
                <label className="range-label">Floor <select value={range} onChange={event => setRange(event.target.value)}><option value="all">All floors</option><option value="low">1–9</option><option value="middle">10–18</option><option value="high">19–25</option><option value="penthouse">26–28</option></select></label>
                <span className="foot">Fictional data for a portfolio study</span>
            </footer>
            {selected && <div className="sheet-backdrop" onClick={() => setSelectedId(null)} onKeyDown={event => { if (event.key === "Escape") setSelectedId(null); if (event.key === "Tab") event.preventDefault(); }}>
                <section className="home-sheet" role="dialog" aria-modal="true" aria-label={`Unit ${selected.id}`} onClick={event => event.stopPropagation()}>
                    <div className="panel-heading"><span className="small-caps">Tower A · Floor {selected.floor} · {selected.position}</span><button className="close-sheet" autoFocus aria-label="Close unit details" onClick={() => setSelectedId(null)}><X size={18} /></button></div>
                    <h2>Unit {selected.id}</h2><p className="sheet-resident">{selected.resident}</p><p>{selected.type} · {selected.label}</p>
                    <dl className="key-values"><div><dt>Monthly fee</dt><dd>{usd(selected.fee)}</dd></div><div><dt>Arrears</dt><dd>{usd(selected.arrears)}</dd></div><div><dt>Days overdue</dt><dd>{selected.days}</dd></div></dl>
                    <h3 className="small-caps history-title">12-month payment history</h3>
                    {historyResult.isLoading ? <p>Loading payment history…</p> : historyError ? <p role="alert">Payment history: {historyError}</p> : payments.filter(p => p.id === selected.id).length === 0 ? <p>No payment history available.</p> : <div className="payment-strip">{payments.filter(p => p.id === selected.id).map(payment => <div key={payment.month} className={`payment-cell ${payment.key}`} title={`${payment.outcome}${payment.days ? ` · ${payment.days} days late` : ""}`}><span>{new Date(`${payment.month.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}</span><strong>{payment.key === "late" ? `${payment.days}d` : payment.key === "ontime" ? "Paid" : payment.key === "unpaid" ? "Unpd" : payment.key === "due" ? "Due" : "—"}</strong></div>)}</div>}
                    <p className="history-key">On time · Late (days) · Unpaid · Due · Not billed</p>
                </section>
            </div>}
        </main>
    );
}

export default App;
