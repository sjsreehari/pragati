"use client";
import { LockKeyhole, UploadCloud, X } from "lucide-react";
import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { MAX_MB, readReport, ReadError } from "@/lib/read";
import { review, type Evidence, type Report, type Review } from "@/lib/review";
import Logo from "./Logo";
import Result from "./Result";

type State =
  | { at: "idle"; error?: string }
  | { at: "reading"; name: string; done: number; total: number }
  | { at: "done"; report: Report; result: Review };

export default function Desk({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ at: "idle" }), [over, setOver] = useState(false), [open, setOpen] = useState<Evidence | null>(null);
  const input = useRef<HTMLInputElement>(null), top = useRef<HTMLDivElement>(null);

  async function check(file?: File) {
    if (!file) return;
    scrollTo({ top: 0 });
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
    <div ref={top} tabIndex={-1} className="app">
      <Result report={state.report} result={state.result} onOpen={setOpen} onReset={() => { setOpen(null); setState({ at: "idle" }); }} />
      <PageView report={state.report} at={open} onClose={() => setOpen(null)} />
    </div>
  );

  const reading = state.at === "reading";
  return (
    <>
      <header className="nav">
        <div className="wrap">
          <a href="#top" aria-label="Pragati, top of page"><Logo /></a>
          <nav aria-label="Page"><a href="#features">Features</a><a href="#timeline">Timeline test</a><a href="#method">Scoring</a><a href="#faq">Questions</a></nav>
          <button className="btn primary" onClick={() => input.current?.click()} disabled={reading}>Check a report</button>
        </div>
      </header>
      <main id="top">
        <section className="hero wrap">
          <h1>Find the gaps in a project report before the committee does</h1>
          <p className="sub">Pragati reads a Detailed Project Report and shows what’s missing, what’s thin and whether the timeline adds up, with page numbers for everything.</p>
          <div className={`drop ${over ? "over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop} aria-busy={reading}>
            {reading ? (
              <div className="reading" role="status">
                <p><b>Reading {state.name}</b></p>
                <progress max={state.total || undefined} value={state.total ? state.done : undefined} aria-label="Reading progress" />
                <p>{state.total ? `Page ${state.done} of ${state.total}` : "Opening the file"}</p>
              </div>
            ) : (
              <>
                <UploadCloud aria-hidden="true" />
                <p className="ask">Drop your report here, or choose a file</p>
                <p className="hint">PDF or Word (.docx), up to {MAX_MB} MB</p>
                <div className="acts">
                  <button className="btn primary" onClick={() => input.current?.click()}>Choose a file</button>
                  <button className="btn" onClick={sample}>Try the sample report</button>
                </div>
              </>
            )}
            {state.at === "idle" && state.error && <p className="error" role="alert">{state.error}</p>}
          </div>
          <p className="private"><LockKeyhole aria-hidden="true" />Read on your device. Never uploaded.</p>
          <input ref={input} type="file" accept=".pdf,.docx,application/pdf" hidden onChange={(e) => { check(e.target.files?.[0]); e.target.value = ""; }} />
        </section>
        {children}
      </main>
    </>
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
          <div className="pagehead"><h2>{report.unit === "page" ? "Page" : "Part"} {at.page}</h2><button className="btn icon" onClick={onClose} aria-label="Close"><X aria-hidden="true" /></button></div>
          <div className="pagetext">{report.pages[at.page - 1].map((l, i) => <p key={i}>{i === at.line ? <mark>{l}</mark> : l}</p>)}</div>
        </>
      )}
    </dialog>
  );
}
