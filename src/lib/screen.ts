import model from "./model.json";

export type Example = { name: string; budget: number; months: number; risky: boolean };
export type Screening = { risk: number; verdict: "risky" | "feasible" | "unclear"; months50: number; similar: Example[]; outside: boolean };

export const evaluation = model.evaluation;
export const range = model.range;

/** Compares a budget (crore) and timeline (months) with the labelled examples. */
export function screen(budget: number, months: number): Screening | null {
  if (!(budget > 0) || !(months > 0)) return null;
  const x = model.intercept + model.logBudget * Math.log(budget);
  const risk = 1 / (1 + Math.exp(-(x + model.logMonths * Math.log(months))));
  const gap = (e: Example) => Math.hypot(Math.log(e.budget / budget), Math.log(e.months / months));
  const [b0, b1] = range.budget, [m0, m1] = range.months;
  return {
    risk,
    verdict: risk >= 0.65 ? "risky" : risk <= 0.35 ? "feasible" : "unclear",
    /** The timeline at which the model is evenly split. */
    months50: Math.round(Math.exp(-x / model.logMonths)),
    similar: [...model.examples].sort((a, b) => gap(a) - gap(b)).slice(0, 4),
    outside: budget < b0 || budget > b1 || months < m0 || months > m1,
  };
}
