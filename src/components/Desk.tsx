"use client";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { MAX_MB, readReport, ReadError } from "@/lib/read";
import { review, type Evidence, type Report, type Review } from "@/lib/review";
import Result from "./Result";

type State =
  | { at: "idle"; error?: string }
  | { at: "reading"; name: string; done: number; total: number }
  | { at: "done"; report: Report; result: Review };

export default function Desk() {
  const [state, setState] = useState<State>({ at: "idle" }), [over, setOver] = useState(false), [open, setOpen] = useState<Evidence | null>(null);
  const input = useRef<HTMLInputElement>(null), top = useRef<HTMLDivElement>(null);

  async function check(file?: File) {
    if (!file) return;
    setState({ at: "reading", name: file.name, done: 0, total: 0 });
    try {
      const report = await readReport(file, (done, total) => setState({ at: "reading", name: file.name, done, total }));
      setState({ at: "done", report, result: review(report) });
    } catch (e) {
      if (!(e instanceof ReadError)) console.error(e);
      setState({ at: "idle", error: e instanceof ReadError ? e.message : "This file couldn’t be read. Try exporting it as a PDF again." });
    }
  }

  async function sample() {
    setState({ at: "reading", name: "the sample report", done: 0, total: 0 });
    try {
      const res = await fetch("/sample-report.pdf");
      if (!res.ok) throw new Error(String(res.status));
      await check(new File([await res.blob()], "Model DPR for NeVA.pdf"));
    } catch {
      setState({ at: "idle", error: "The sample couldn’t be downloaded. Check your connection and try again." });
    }
  }

  useEffect(() => { if (state.at === "done") top.current?.focus({ preventScroll: true }); if (state.at === "done") scrollTo({ top: 0 }); }, [state.at]);

  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); check(e.dataTransfer.files[0]); };

  if (state.at === "done") return (
    <div ref={top} tabIndex={-1} className="focus-top">
      <Result report={state.report} result={state.result} onOpen={setOpen} onReset={() => { setOpen(null); setState({ at: "idle" }); }} />
      <PageView report={state.report} at={open} onClose={() => setOpen(null)} />
    </div>
  );

  const reading = state.at === "reading";
  return (
    <section className="intro">
      <div className="pitch">
        <h1>Check a project report before the committee does</h1>
        <p>Give Pragati a Detailed Project Report. It shows which sections are missing or thin, with page numbers, and whether the timeline looks realistic for the budget.</p>
      </div>
      <div className={`file ${over ? "over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop} aria-busy={reading}>
        {reading ? (
          <div className="reading" role="status">
            <p>Reading {state.name}</p>
            <progress max={state.total || undefined} value={state.total ? state.done : undefined} aria-label="Reading progress" />
            <p>{state.total ? `Page ${state.done} of ${state.total}` : "Opening the file"}</p>
          </div>
        ) : (
          <>
            <p className="ask">Drop the report here</p>
            <p>PDF or Word (.docx), up to {MAX_MB} MB</p>
            <div className="acts">
              <button className="main" onClick={() => input.current?.click()}>Choose a file</button>
              <button onClick={sample}>Try a sample report</button>
            </div>
            <input ref={input} type="file" accept=".pdf,.docx,application/pdf" hidden onChange={(e) => { check(e.target.files?.[0]); e.target.value = ""; }} />
          </>
        )}
        {state.at === "idle" && state.error && <p className="error" role="alert">{state.error}</p>}
      </div>
      <p className="private">The report is read on your own device. It isn’t uploaded or stored anywhere.</p>
    </section>
  );
}

function PageView({ report, at, onClose }: { report: Report; at: Evidence | null; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!at) { box.current?.close(); return; }
    if (!box.current?.open) box.current?.showModal();
    box.current?.querySelector("mark")?.scrollIntoView({ block: "center" });
  }, [at]);
  return (
    <dialog ref={box} className="pageview" onClose={onClose} onClick={(e) => e.target === box.current && onClose()} aria-label="Text of the page">
      {at && (
        <>
          <div className="pagehead"><h2>{report.unit === "page" ? "Page" : "Part"} {at.page}</h2><button onClick={onClose}>Close</button></div>
          <div className="pagetext">{report.pages[at.page - 1].map((l, i) => <p key={i}>{i === at.line ? <mark>{l}</mark> : l}</p>)}</div>
        </>
      )}
    </dialog>
  );
}
