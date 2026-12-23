import { ArrowRight, FileSearch, FileWarning, IndianRupee, ListChecks, LockKeyhole, Printer } from "lucide-react";
import Desk from "@/components/Desk";
import Logo from "@/components/Logo";
import Ring from "@/components/Ring";
import Timeline from "@/components/Timeline";
import { GUIDELINES } from "@/lib/guidelines";
import { evaluation } from "@/lib/screen";

const CODE = "https://github.com/sjsreehari/pragati";
const pct = (n: number) => `${Math.round(n * 100)}%`;

const FAQ = [
  ["Is my report uploaded?", "No. The file is opened and read by your own browser. There is no server that receives it, and the site is configured so the browser refuses to send data to any other address."],
  ["Which files work?", "PDF and Word (.docx) files up to 100 MB. A scanned PDF has no text inside, so run it through OCR first."],
  ["Is the checklist official?", "No. The nine sections and their points are this project’s own, written with reports to the Ministry of Development of North Eastern Region in mind. No ministry has endorsed it."],
  ["Does a high score mean the project is good?", "No. It means the expected sections are there with enough text. Whether the contents are right still needs a person."],
  ["Does it read Hindi or other languages?", "Not yet. The section headings are matched in English, so other languages will score low."],
];

export default function Page() {
  return (
    <Desk>
      <section className="shot wrap" aria-label="What a review looks like">
        <div className="window">
          <div className="window-bar"><span>Sample report: model DPR for NeVA</span><span className="pill bad">Return for changes</span></div>
          <div className="window-body">
            <div className="w-score"><Ring score={86} tone="good" size={124} /><p><b>Completeness</b>44 pages read</p></div>
            <ol className="w-list">
              <li><b>Fill in the blanks</b><span>14 lines still have placeholders</span><em>p. 1</em></li>
              <li><b>Expand “Implementation plan and timeline”</b><span>Only 29 words under its heading</span><em>p. 44</em></li>
              <li><b>State the total project cost</b><span>No total could be found</span></li>
            </ol>
            <div className="w-bars">
              {[["Introduction", 850], ["Cost and financing", 931], ["Objectives", 657], ["Beneficiaries", 243], ["Timeline", 29]].map(([n, w]) => (
                <p key={n}><span>{n}</span><i><b className={Number(w) < 80 ? "bad" : ""} style={{ width: `${Math.max(3, Number(w) / 9.31)}%` }} /></i><small>{w} words</small></p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap features" id="features">
        <h2>Everything a first review looks for</h2>
        <div className="bento">
          <article className="wide">
            <FileSearch aria-hidden="true" />
            <h3>Every finding shows its evidence</h3>
            <p>Click a page number to open that page with the exact line highlighted, so you can agree or disagree in seconds.</p>
            <div className="mini-page" aria-hidden="true"><small>Page 18</small><p>12 Civil construction cost</p><p><mark>13 Total Project Cost Rs. 6,43,42,30,358</mark></p><p>14 Cost per kilometre</p></div>
          </article>
          <article><IndianRupee aria-hidden="true" /><h3>Finds cost and period</h3><p>Picks the project total and completion time out of hundreds of pages, and tells them apart from unit rates and design life.</p></article>
          <article><FileWarning aria-hidden="true" /><h3>Catches unfinished drafts</h3><p>Spots placeholders like “Rs XX,XX,XXX”, dotted blanks and “to be decided” before a reviewer does.</p></article>
          <article><ListChecks aria-hidden="true" /><h3>Says what to fix first</h3><p>Gaps become a short list in order of importance, written as instructions.</p></article>
          <article><Printer aria-hidden="true" /><h3>Ready to share</h3><p>Print the review, save it as a PDF, or download the data as JSON.</p></article>
        </div>
      </section>

      <section className="band" id="timeline">
        <div className="wrap split">
          <div>
            <h2>Test a timeline before you commit to it</h2>
            <p>Move the sliders. Pragati compares the budget and period with {evaluation.examples} labelled example projects from the North East.</p>
            <dl className="facts">
              <div><dt>Agreement with labels, cross-validated</dt><dd>{pct(evaluation.accuracy)}</dd></div>
              <div><dt>Baseline: always say “feasible”</dt><dd>{pct(evaluation.alwaysFeasible)}</dd></div>
              <div><dt>Risky examples caught</dt><dd>{evaluation.riskyCaught[0]} of {evaluation.riskyCaught[1]}</dd></div>
            </dl>
            <p className="fine">The examples are one-line descriptions written for a hackathon, not records of real projects. Use the result to decide what to ask, not what to approve.</p>
          </div>
          <Timeline />
        </div>
      </section>

      <section className="wrap split" id="method">
        <div>
          <h2>A score you can explain</h2>
          <p>Pragati finds each section by its heading and counts the words under it. A full section earns all its points, a thin one 60%, a passing mention 35%.</p>
          <p>Contents pages and repeated headers are ignored, so a section can’t score just by being listed.</p>
        </div>
        <table className="weights">
          <caption>Points for each section</caption>
          <tbody>{GUIDELINES.map((g) => <tr key={g.id}><th scope="row">{g.title}</th><td>{g.required ? <><i style={{ width: `${g.weight * 5}px` }} />{g.weight}</> : "Optional"}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="wrap">
        <div className="privacy">
          <LockKeyhole aria-hidden="true" />
          <div><h2>Your report stays on your device</h2><p>Drafts are often confidential. Pragati reads them inside your browser: no upload, no account, no database.</p></div>
        </div>
      </section>

      <section className="wrap split" id="faq">
        <h2>Questions</h2>
        <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>

      <section className="wrap last">
        <h2>Check your report now</h2>
        <a className="btn primary big" href="#top">Choose a file <ArrowRight aria-hidden="true" /></a>
      </section>

      <footer>
        <div className="wrap foot">
          <Logo />
          <p>Built by <a href="https://github.com/sjsreehari">Sreehari S J</a> and Abhay for Smart India Hackathon. Not a government website.</p>
          <a href={CODE}>Source code</a>
        </div>
      </footer>
    </Desk>
  );
}
