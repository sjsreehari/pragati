"use client";
import { useState } from "react";
import type { Evidence, Report, Review, Status } from "@/lib/review";
import { screen } from "@/lib/screen";
import Stamp from "./Stamp";

const WORDS: Record<Status, string> = { covered: "Covered", thin: "Thin", mentioned: "Only mentioned", missing: "Missing" };
const crore = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })} crore`;

type Props = { report: Report; result: Review; onOpen: (e: Evidence) => void; onReset: () => void };

export default function Result({ result: r, onOpen, onReset }: Props) {
  const [budget, setBudget] = useState(r.cost ? String(r.cost.value) : ""), [months, setMonths] = useState(r.months ? String(r.months.value) : "");
  const s = screen(Number(budget), Number(months));
  const refs = (list: Evidence[]) => {
    const seen = new Set<number>();
    return list.filter((e) => !seen.has(e.page) && seen.add(e.page)).map((e) => (
      <button key={e.page} className="ref" onClick={() => onOpen(e)} title={e.text}>{r.unit === "page" ? "p. " : "part "}{e.page}</button>
    ));
  };

  function save() {
    const data = { ...r, level: r.level.label, screening: s && { budget: Number(budget), months: Number(months), verdict: s.outside ? "outside range" : s.verdict } };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${r.name.replace(/\.\w+$/, "")} review.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <article className="sheet">
      <header className="sheet-head">
        <div>
          <h1>{r.name.replace(/\.\w+$/, "")}</h1>
          <p>{r.unit === "page" ? `${r.pages} pages, ` : ""}{r.words.toLocaleString("en-IN")} words</p>
          <div className="acts no-print">
            <button className="main" onClick={onReset}>Check another report</button>
            <button onClick={() => print()}>Print or save as PDF</button>
            <button onClick={save}>Download data</button>
          </div>
        </div>
        <Stamp text={r.stamp} score={r.score} />
      </header>

      <section className="remarks">
        <h2>{r.remarks.length ? "What to fix, most important first" : "Nothing to fix"}</h2>
        {r.remarks.length ? <ol>{r.remarks.map((t) => <li key={t}>{t}</li>)}</ol> : <p>Every section is present with enough text, and the cost and period are stated.</p>}
      </section>

      <section>
        <h2>Sections</h2>
        <ul className="ledger">
          {r.sections.map((x) => (
            <li key={x.id} className={x.status}>
              <span className="what">{x.title}{!x.required && <small> Optional</small>}</span>
              <span className="state">{WORDS[x.status]}</span>
              <span className="count">{x.words ? `${x.words.toLocaleString("en-IN")} word${x.words === 1 ? "" : "s"}` : ""}</span>
              <span className="refs">{refs(x.evidence)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Other things reviewers ask for</h2>
        <ul className="ledger">
          {r.checks.map((c) => (
            <li key={c.id} className={c.found ? "covered" : "missing"}>
              <span className="what">{c.label}</span>
              <span className="state wide">{c.detail}</span>
              <span className="refs">{refs(c.evidence)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="screen">
        <h2>Is the timeline realistic?</h2>
        <p>{r.cost || r.months ? "These figures were found in the report. Correct them if they’re wrong." : "No figures were found in the report. Enter them to compare."}</p>
        <div className="inputs">
          <label>Total cost, in crore rupees<input type="number" inputMode="decimal" min="0" step="any" value={budget} onChange={(e) => setBudget(e.target.value)} />{r.cost && <span className="refs">Found on {refs([r.cost.evidence])}</span>}</label>
          <label>Time to complete, in months<input type="number" inputMode="numeric" min="0" step="any" value={months} onChange={(e) => setMonths(e.target.value)} />{r.months && <span className="refs">Found on {refs([r.months.evidence])}</span>}</label>
        </div>
        <div aria-live="polite">
          {!s ? <p className="answer">Enter both figures to see the comparison.</p>
            : s.outside ? <p className="answer">This project is outside the range of the examples, which run from ₹2 to ₹500 crore and 3 to 48 months. There’s nothing fair to compare it with.</p>
            : <>
              <p className="answer">{s.verdict === "risky" ? "This looks short for the budget." : s.verdict === "feasible" ? "This looks realistic for the budget." : "This could go either way."} Among the examples, projects of about {crore(Number(budget))} move from risky to feasible at around {s.months50} months.</p>
              <h3>Closest examples</h3>
              <ul className="ledger plain">{s.similar.map((e) => <li key={e.name}><span className="what">{e.name}</span><span className="count">{crore(e.budget)}, {e.months} months</span><span className="state">{e.risky ? "Risky" : "Feasible"}</span></li>)}</ul>
            </>}
        </div>
      </section>
    </article>
  );
}
