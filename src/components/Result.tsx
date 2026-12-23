"use client";
import { Check, CircleAlert, CircleDashed, Download, Minus, Plus, Printer } from "lucide-react";
import { useState } from "react";
import type { Evidence, Report, Review, Status } from "@/lib/review";
import { screen } from "@/lib/screen";
import Logo from "./Logo";
import Ring, { toneOf } from "./Ring";

const STATUS: Record<Status, { label: string; tone: string }> = {
  covered: { label: "Covered", tone: "good" }, thin: { label: "Thin", tone: "warn" },
  mentioned: { label: "Mentioned", tone: "warn" }, missing: { label: "Missing", tone: "bad" },
};
const crore = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })} crore`;

type Props = { report: Report; result: Review; onOpen: (e: Evidence) => void; onReset: () => void };

export default function Result({ result: r, onOpen, onReset }: Props) {
  const [budget, setBudget] = useState(r.cost ? String(r.cost.value) : ""), [months, setMonths] = useState(r.months ? String(r.months.value) : "");
  const s = screen(Number(budget), Number(months));
  const covered = r.sections.filter((x) => x.status === "covered").length, most = Math.max(1, ...r.sections.map((x) => x.words));
  const stampTone = r.stamp.startsWith("Return") ? "bad" : r.stamp === "Forward" ? "good" : "warn";
  const refs = (list: Evidence[]) => {
    const seen = new Set<number>();
    return list.filter((e) => !seen.has(e.page) && seen.add(e.page)).map((e) => (
      <button key={e.page} className="ref" onClick={() => onOpen(e)} title={e.text}>{r.unit === "page" ? "p. " : "part "}{e.page}</button>
    ));
  };

  function save() {
    const data = { ...r, level: r.level.label, screening: s && { budget: Number(budget), months: Number(months), verdict: s.outside ? "outside range" : s.verdict } };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: `${r.name.replace(/\.\w+$/, "")} review.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <header className="nav">
        <div className="wrap">
          <button className="plain" onClick={onReset} aria-label="Pragati, back to start"><Logo /></button>
          <div className="acts">
            <button className="btn" onClick={() => print()} aria-label="Print or save as PDF"><Printer aria-hidden="true" /><span>Print</span></button>
            <button className="btn" onClick={save} aria-label="Download the review as JSON"><Download aria-hidden="true" /><span>Export</span></button>
            <button className="btn primary" onClick={onReset} aria-label="Check another report"><Plus aria-hidden="true" /><span>New review</span></button>
          </div>
        </div>
      </header>
      <main className="wrap dash">
        <div className="title">
          <h1>{r.name.replace(/\.\w+$/, "")}</h1>
          <p>{r.unit === "page" ? `${r.pages} pages, ` : ""}{r.words.toLocaleString("en-IN")} words</p>
        </div>

        <section className="card overview" aria-label="Summary">
          <Ring score={r.score} tone={toneOf(r.score)} />
          <div className="verdict"><p className={`pill lg ${stampTone}`}>{r.stamp}</p><p>{r.remarks.length ? `${r.remarks.length} thing${r.remarks.length === 1 ? "" : "s"} to fix. ${r.level.label} on sections.` : "Every expected section is present with enough text."}</p></div>
          <dl>
            <div><dt>Sections covered</dt><dd>{covered} of {r.sections.length}</dd></div>
            <div><dt>Total cost</dt><dd>{r.cost ? crore(r.cost.value) : "Not found"}</dd>{r.cost && <span>{refs([r.cost.evidence])}</span>}</div>
            <div><dt>Time to complete</dt><dd>{r.months ? `${r.months.value} months` : "Not found"}</dd>{r.months && <span>{refs([r.months.evidence])}</span>}</div>
          </dl>
        </section>

        <section className="card fixes">
          <h2>What to fix</h2>
          {r.remarks.length ? <ol>{r.remarks.map((t) => <li key={t}>{t}</li>)}</ol> : <p>Nothing. The sections are present, and the cost and period are stated.</p>}
        </section>

        <section className="card sections">
          <h2>Sections</h2>
          <ul>
            {r.sections.map((x) => (
              <li key={x.id}>
                <span className="s-name">{x.title}{!x.required && <small> Optional</small>}</span>
                <span className={`pill ${STATUS[x.status].tone}`}>{STATUS[x.status].label}</span>
                <span className="meter"><i className={STATUS[x.status].tone} style={{ width: `${x.words ? Math.max(2, (x.words / most) * 100) : 0}%` }} /></span>
                <span className="s-words">{x.words.toLocaleString("en-IN")} word{x.words === 1 ? "" : "s"}</span>
                <span className="refs">{refs(x.evidence)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card checks">
          <h2>Other checks</h2>
          <ul>
            {r.checks.map((c) => (
              <li key={c.id}>
                {c.found ? <Check className="good" aria-hidden="true" /> : c.id === "blanks" ? <CircleAlert className="bad" aria-hidden="true" /> : <Minus className="warn" aria-hidden="true" />}
                <div><b>{c.label}</b><p>{c.detail}</p><span className="refs">{refs(c.evidence)}</span></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card time">
          <h2>Timeline</h2>
          <p className="muted">{r.cost || r.months ? "Found in the report. Correct the figures if they’re wrong." : "No figures were found. Enter them to compare."}</p>
          <div className="inputs">
            <label>Cost, ₹ crore<input type="number" inputMode="decimal" min="0" step="any" value={budget} onChange={(e) => setBudget(e.target.value)} /></label>
            <label>Months<input type="number" inputMode="numeric" min="0" step="any" value={months} onChange={(e) => setMonths(e.target.value)} /></label>
          </div>
          <div aria-live="polite">
            {!s ? <p className="none"><CircleDashed aria-hidden="true" />Enter both figures to see the comparison.</p>
              : s.outside ? <p className="none"><CircleDashed aria-hidden="true" />Outside the range of the examples (₹2 to ₹500 crore, 3 to 48 months), so there’s nothing fair to compare it with.</p>
              : <>
                <p className="t-say"><span className={`pill ${s.verdict === "risky" ? "bad" : s.verdict === "feasible" ? "good" : "warn"}`}>{s.verdict === "risky" ? "Looks too short" : s.verdict === "feasible" ? "Looks realistic" : "Borderline"}</span></p>
                <p>Examples of about {crore(Number(budget))} become feasible at around {s.months50} months.</p>
                <ul className="similar">{s.similar.slice(0, 3).map((e) => <li key={e.name}><span>{e.name}<small>{crore(e.budget)}, {e.months} months</small></span><span className={`pill ${e.risky ? "bad" : "good"}`}>{e.risky ? "Risky" : "Feasible"}</span></li>)}</ul>
              </>}
          </div>
        </section>
      </main>
    </>
  );
}
