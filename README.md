# Pragati (प्रगति)

Check a Detailed Project Report (DPR) before the committee does.

**Live: https://pragati-dpr.vercel.app**

![Pragati's review of a sample report, with a stamp, a list of fixes and page references](docs/screenshot.jpg)

## What it does

- **Reads PDF and Word reports** in the browser. A 213-page report takes a few seconds.
- **Finds nine expected sections** and marks each as covered, thin, only mentioned or missing.
- **Shows its evidence.** Every finding links to the page, with the line highlighted.
- **Lists what to fix**, most important first, including blanks left in a template.
- **Pulls out the total cost and completion period**, and screens whether the timeline looks realistic.
- **Prints a clean review** or downloads it as JSON.

## Privacy

The report never leaves the device. There is no upload, no server code and no database. The site's Content Security Policy makes the browser refuse connections to any other host.

## Architecture

```mermaid
flowchart LR
  F[PDF or .docx] --> R["read.ts<br>pdf.js or mammoth"]
  R --> L["lines.ts<br>rebuild lines from positions"]
  L --> V["review.ts<br>headings, sections, figures, blanks"]
  V --> U[Review sheet]
  V -->|cost and months| S["screen.ts<br>timeline screen"]
  S --> U
  D[model/data.csv] -->|train.py| M[model.json]
  M --> S
```

It is a static Next.js site on Vercel, so every visit is served from the CDN.

## The timeline screen

A logistic regression on two numbers: the logs of the budget and the timeline.

| Measure | Result |
| --- | --- |
| Labelled examples | 110 (66 feasible, 44 risky) |
| Accuracy, 5-fold cross-validation repeated 20 times | 91.7% ± 5.4 |
| Always answering "feasible" | 60% |
| Risky examples caught, leave-one-out | 38 of 44 |

**Read this before trusting it.** The examples are one-line descriptions written for a hackathon, not records of real projects, so these figures say how well the model agrees with its authors, not how well it predicts outcomes. It gives no answer outside ₹2 to ₹500 crore or 3 to 48 months.

The first version used XGBoost on 500 word features. It scored the same, so the simpler model replaced it.

## Limits

- It checks whether a section is present, not whether its contents are right.
- The checklist and weights are this project's own and are not endorsed by any ministry.
- Scanned PDFs need OCR first. Reports in languages other than English will score low.

## Run it

Needs Node 22 or newer.

```bash
git clone https://github.com/sjsreehari/pragati.git
cd pragati
npm install
npm run dev
```

`npm test` includes a check against a real 44-page document. To retrain the model:

```bash
pip install pandas scikit-learn
python model/train.py
```

## Version 1

The Smart India Hackathon version, with a Flask API and a React dashboard, is still in the history [at commit 650b44e](https://github.com/sjsreehari/pragati/tree/650b44e).

## Credits

Built by [Sreehari S J](https://github.com/sjsreehari) and Abhay. The sample report is the public model DPR for the National e-Vidhan Application. Licensed under [MIT](LICENSE).
