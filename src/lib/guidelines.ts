export type Guideline = {
  id: string;
  title: string;
  weight: number;
  required: boolean;
  /** Matched against headings. */
  heading: RegExp;
  /** Matched against running text when there is no heading. */
  text: RegExp;
  /** What to do when it is missing. */
  fix: string;
};

/**
 * Sections and weights this project set for reports to the Ministry of Development
 * of North Eastern Region. They are the project's own checklist, not an official one.
 */
export const GUIDELINES: Guideline[] = [
  { id: "summary", title: "Executive summary", weight: 10, required: true, heading: /executive summary|project (summary|brief|overview|at a glance)|salient features|synopsis/i, text: /executive summary|salient features/i, fix: "Add an executive summary covering the need, scope, cost and time in one or two pages." },
  { id: "introduction", title: "Introduction and background", weight: 15, required: true, heading: /introduction|background|rationale|project context|need (for|of) (the )?project/i, text: /background of the project|need for the project/i, fix: "Explain why the project is needed and what exists on the ground today." },
  { id: "objectives", title: "Objectives", weight: 12, required: true, heading: /\bobjectives?\b|\bgoals?\b|\baims?\b|purpose of/i, text: /\b(main|primary|key|project) objectives?\b|\bobjectives? of\b|\baims? (at|to|of)\b/i, fix: "State the objectives as results that can be measured." },
  { id: "beneficiaries", title: "Beneficiaries and impact", weight: 10, required: true, heading: /beneficiar|stakeholders?|social (impact|assessment|analysis)|target (population|group)|socio.?economic/i, text: /beneficiar(y|ies)|population served|stakeholders?/i, fix: "Say who benefits, how many people, and how that was counted." },
  { id: "technical", title: "Technical design", weight: 15, required: true, heading: /technical|specifications?|\bdesigns?\b|methodology|engineering|system architecture|survey|investigation|standards/i, text: /technical specifications?|design (standards|criteria|parameters)|as per IRC/i, fix: "Add the design basis, specifications and standards followed." },
  { id: "financial", title: "Cost and financing", weight: 15, required: true, heading: /\bcosts?\b|budget|financ|funding|estimates?\b|economic analysis|outlay/i, text: /total (project )?cost|estimated cost|cost estimate|funding pattern/i, fix: "Break the cost into heads, name the rates used and state who pays which share." },
  { id: "plan", title: "Implementation plan and timeline", weight: 12, required: true, heading: /implementation|time ?line|schedule|milestones?|work ?plan|construction (planning|programme|period)|phasing|project execution/i, text: /construction period|completion period|implementation (plan|schedule)|milestones?/i, fix: "Add a schedule with milestones, and name who is responsible for each." },
  { id: "sustainability", title: "Operation and maintenance", weight: 8, required: true, heading: /maintenance|sustainab|\bO ?& ?M\b|operations?\b/i, text: /operation and maintenance|\bO ?& ?M\b|maintenance (cost|period|plan)/i, fix: "Say who will run and maintain the asset, and how that will be paid for." },
  { id: "risk", title: "Risks and mitigation", weight: 3, required: false, heading: /\brisks?\b|mitigation|contingenc/i, text: /risk (assessment|mitigation|analysis)|mitigation measures/i, fix: "List the main risks and what will be done about each." },
];

export const LEVELS = [
  { from: 90, label: "Complete", stamp: "Forward" },
  { from: 75, label: "Nearly complete", stamp: "Forward with remarks" },
  { from: 60, label: "Usable, with gaps", stamp: "Forward with remarks" },
  { from: 40, label: "Significant gaps", stamp: "Return for changes" },
  { from: 0, label: "Incomplete", stamp: "Return for changes" },
] as const;
