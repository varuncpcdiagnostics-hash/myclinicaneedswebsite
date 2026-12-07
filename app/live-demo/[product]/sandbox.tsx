"use client";

import { useCallback, useEffect, useState } from "react";
import { demoProducts } from "../../../lib/demo";
import { recordDemoStart } from "../../actions";

const views = ["Dashboard", "Registration", "Billing", "Reports", "Inventory"] as const;
type View = typeof views[number];
const duration = 30 * 60 * 1000;

export default function Demo({ product }: { product: keyof typeof demoProducts }) {
  const config = demoProducts[product];
  const [view, setView] = useState<View>("Dashboard");
  const [records, setRecords] = useState(1);
  const [bills, setBills] = useState(0);
  const [stock, setStock] = useState(8);
  const [guided, setGuided] = useState(false);
  const [compact, setCompact] = useState(false);
  const [expiry, setExpiry] = useState(0);
  const [expired, setExpired] = useState(false);
  const [notice, setNotice] = useState("");

  const reset = useCallback(() => {
    setRecords(1);
    setBills(0);
    setStock(8);
    setView("Dashboard");
    setNotice("");
  }, []);

  function start() {
    reset();
    setExpiry(Date.now() + duration);
    setExpired(false);
    void recordDemoStart(product).catch(() => {});
  }

  useEffect(() => {
    if (!expiry) return;
    const timer = window.setTimeout(() => { reset(); setExpired(true); }, Math.max(0, expiry - Date.now()));
    return () => window.clearTimeout(timer);
  }, [expiry, reset]);

  const tour = ["Review sample totals.", "Add a fictional entry.", "Post a sample charge.", "Review the activity report.", "Update the fictional stock balance."];

  return (
    <div className={`form-card demo-sandbox${compact ? " compact-preview" : ""}`}>
      <p>{config.process} This sandbox uses fictional data. Changes stay in this browser session.</p>
      {!expiry || expired ? (
        <div className="buttons">
          {expired && <p role="status">Your session expired and the sample data was reset.</p>}
          <button type="button" className="button primary" onClick={start}>{expired ? "Start a new session" : "Start guest demo"}</button>
        </div>
      ) : (
        <>
          <div className="buttons">
            <button type="button" className="button secondary small" aria-pressed={guided} onClick={() => setGuided(!guided)}>Guided walkthrough</button>
            <button type="button" className="button secondary small" aria-pressed={compact} onClick={() => setCompact(!compact)}>Compact preview</button>
            <button type="button" className="button secondary small" onClick={reset}>Reset demo data</button>
          </div>
          <nav className="filters" aria-label="Demo workflows">
            {views.map((item) => <button type="button" key={item} className="button small secondary" aria-pressed={view === item} onClick={() => { setView(item); setNotice(""); }}>{item}</button>)}
          </nav>
          <section className="demo-panel">
            <h2>{view}</h2>
            {guided && <p>{tour[views.indexOf(view)]}</p>}
            {view === "Dashboard" && <p>{records} sample entries · {bills} posted charges · {stock} stock units</p>}
            {view === "Registration" && <><p>{records} entries in {config.example}.</p><button type="button" className="button primary" disabled={records >= 100} onClick={() => { setRecords(records + 1); setNotice("Fictional entry added."); }}>Register {config.record.toLowerCase()}</button></>}
            {view === "Billing" && <><p>{bills} of {records} entries billed. Each simulated charge is 100 demo units.</p><button type="button" className="button primary" disabled={bills >= records} onClick={() => { setBills(bills + 1); setNotice("Sample charge posted."); }}>Post sample charge</button></>}
            {view === "Reports" && <dl><dt>Registered entries</dt><dd>{records}</dd><dt>Billing total (demo units)</dt><dd>{bills * 100}</dd><dt>Stock balance</dt><dd>{stock}</dd></dl>}
            {view === "Inventory" && <><p>{config.inventory} in stock {stock}</p><div className="buttons"><button type="button" className="button secondary" disabled={stock === 0} onClick={() => setStock(stock - 1)}>Use one</button><button type="button" className="button secondary" disabled={stock >= 100} onClick={() => setStock(stock + 1)}>Restock one</button></div></>}
            <p role="status">{notice}</p>
            {guided && view !== "Inventory" && <button type="button" className="button secondary" onClick={() => { setView(views[views.indexOf(view) + 1]); setNotice(""); }}>Next step</button>}
          </section>
        </>
      )}
    </div>
  );
}




