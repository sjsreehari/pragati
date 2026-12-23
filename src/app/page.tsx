import Desk from "@/components/Desk";
import { GUIDELINES } from "@/lib/guidelines";
import { evaluation } from "@/lib/screen";

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function Page() {
  return (
    <>
      <header className="top no-print">
        <p className="brand"><span lang="hi">प्रगति</span> Pragati</p>
        <nav aria-label="Page"><a href="#method">Method</a><a href="https://github.com/sjsreehari/pragati">Code</a></nav>
      </header>
      <main>
        <Desk />
        <section id="method" className="method no-print">
          <h2>How the check works</h2>
          <div className="cols">
            <div>
              <h3>Completeness</h3>
              <p>Pragati looks for nine sections by their headings and counts the words under each. A full section earns all its points, a thin one 60%, and a passing mention 35%. Contents pages and running headers are ignored.</p>
              <table>
                <caption>Points for each section</caption>
                <tbody>{GUIDELINES.map((g) => <tr key={g.id}><th scope="row">{g.title}</th><td>{g.required ? g.weight : "Optional"}</td></tr>)}</tbody>
              </table>
            </div>
            <div>
              <h3>Timeline screen</h3>
              <p>A small model compares the budget and timeline with {evaluation.examples} example projects from the North East that were labelled feasible or risky.</p>
              <p>In cross-validation it agreed with the labels {pct(evaluation.accuracy)} of the time. Always answering “feasible” would score {pct(evaluation.alwaysFeasible)}. It caught {evaluation.riskyCaught[0]} of the {evaluation.riskyCaught[1]} risky examples.</p>
              <p>The examples are one-line descriptions written for a hackathon, not records of real projects. Use the result to decide what to ask about, not what to approve.</p>
              <h3>What it can’t judge</h3>
              <p>It finds whether a section is there, not whether it is right. The section list is this project’s own and isn’t endorsed by any ministry. Scanned pages can’t be read, and reports in languages other than English will score low.</p>
            </div>
          </div>
        </section>
      </main>
      <footer className="no-print">
        <p>Built by <a href="https://github.com/sjsreehari">Sreehari S J</a> and Abhay for Smart India Hackathon. Not a government website.</p>
        <p>The sample is a public model report for the National e-Vidhan Application.</p>
      </footer>
    </>
  );
}
