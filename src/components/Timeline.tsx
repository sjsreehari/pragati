"use client";
import { useState } from "react";
import { range, screen } from "@/lib/screen";

const say = { risky: "Looks too short", feasible: "Looks realistic", unclear: "Borderline" };
const tone = { risky: "bad", feasible: "good", unclear: "warn" };

/** Try the timeline screen with any budget and period. The budget slider is logarithmic. */
export default function Timeline() {
  const [b, setB] = useState(50), [months, setMonths] = useState(9);
  const s = screen(b, months)!;
  const [lo, hi] = range.budget, span = Math.log(hi / lo);
  const toBudget = (v: number) => { const n = lo * Math.exp((v / 100) * span); return n < 20 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10; };
  const at = (m: number) => `${Math.min(100, Math.max(0, ((m - range.months[0]) / (range.months[1] - range.months[0])) * 100))}%`;
  return (
    <div className="demo">
      <div className="controls">
        <label><span>Project cost <b>₹{b} crore</b></span><input type="range" min={0} max={100} value={(Math.log(b / lo) / span) * 100} step="any" onChange={(e) => setB(toBudget(Number(e.target.value)))} aria-valuetext={`${b} crore rupees`} /></label>
        <label><span>Time to complete <b>{months} months</b></span><input type="range" min={range.months[0]} max={range.months[1]} value={months} onChange={(e) => setMonths(Number(e.target.value))} aria-valuetext={`${months} months`} /></label>
      </div>
      <div className="demo-out" aria-live="polite">
        <p className={`pill ${tone[s.verdict]}`}>{say[s.verdict]}</p>
        <p>Similar examples become feasible at around <b>{s.months50} months</b>.</p>
        <div className="track" aria-hidden="true"><i style={{ left: at(s.months50) }}><small>Turning point</small></i><b className={tone[s.verdict]} style={{ left: at(months) }} /></div>
        <p className="near-title">Closest examples</p>
        <ul>{s.similar.slice(0, 3).map((e) => <li key={e.name}><span>{e.name}<small>₹{e.budget} crore, {e.months} months</small></span><span className={`pill ${e.risky ? "bad" : "good"}`}>{e.risky ? "Risky" : "Feasible"}</span></li>)}</ul>
      </div>
    </div>
  );
}
