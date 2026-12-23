import { readFileSync } from "node:fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { beforeAll, describe, expect, it } from "vitest";
import { toLines } from "@/lib/lines";
import { headingDepth, review, type Review } from "@/lib/review";
import { evaluation, screen } from "@/lib/screen";

const filler = Array.from({ length: 12 }, () => "The district has one bridge and it closes for three months of every year.");
const page = (...lines: string[]) => ({ name: "t.pdf", unit: "page" as const, pages: [lines] });

describe("headings", () => {
  it.each(["1. Introduction about the Project", "10.8 Routine and Periodic Maintenance Cost", "COST ESTIMATES", "Risk Assessment and Mitigation"])("accepts %s", (l) => expect(headingDepth(l)).toBeGreaterThan(0));
  it.each(["The cost of the project is large.", "3.2 Cost estimates ........ 14", "12 34 56 78", "1. install the pump and test it.", "Cost"])("rejects %s", (l) => expect(headingDepth(l)).toBe(0));
  it("knows a subsection from a section", () => expect(headingDepth("4.2.1 Design Basis")).toBeGreaterThan(headingDepth("4 Design")));
});

describe("figures", () => {
  const cost = (l: string) => review(page(l)).cost?.value;
  it("reads crore, lakh and plain rupees", () => {
    expect(cost("Total project cost is Rs. 643.42 crore")).toBe(643.42);
    expect(cost("Estimated cost: ₹ 85 lakh")).toBe(0.85);
    expect(cost("Total Project Cost Rs. 6,43,42,30,358")).toBe(643.42);
  });
  it("prefers the total to a rate", () => expect(review(page("Total project cost Rs. 40 crore", "", "", "Project cost per km Rs. 90 crore")).cost?.value).toBe(40));
  it("reads the construction period, not the design life", () => {
    expect(review(page("Design life 20 years", "x", "Construction Period - 3 Years")).months?.value).toBe(36);
    expect(review(page("Defect liability period 24 months")).months).toBeNull();
  });
});

describe("sections", () => {
  const of = (r: Review, id: string) => r.sections.find((s) => s.id === id)!;
  it("grades covered, thin and missing", () => {
    const r = review(page("1 INTRODUCTION", ...filler, "2 COST ESTIMATE", "Rs. 4 crore."));
    expect([of(r, "introduction").status, of(r, "financial").status, of(r, "sustainability").status]).toEqual(["covered", "thin", "missing"]);
  });
  it("doesn't count a contents page", () => {
    const r = review({ name: "t", unit: "page", pages: [["CONTENTS", "1 Introduction 4", "2 Risk Assessment 9"], ["Nothing else here at all"]] });
    expect(r.score).toBe(0);
  });
  it("never forwards a report without a total cost", () => expect(review(page("1 INTRODUCTION", ...filler)).stamp).toBe("Return for changes"));
});

describe("a real document: the model report for NeVA", () => {
  let r: Review;
  beforeAll(async () => {
    const d = await getDocument({ data: new Uint8Array(readFileSync("public/sample-report.pdf")) }).promise, pages: string[][] = [];
    for (let n = 1; n <= d.numPages; n++) pages.push(toLines((await (await d.getPage(n)).getTextContent()).items as Parameters<typeof toLines>[0]));
    r = review({ name: "sample", unit: "page", pages });
  });
  it("finds the introduction on page 3", () => expect(r.sections[1]).toMatchObject({ status: "covered", evidence: expect.arrayContaining([expect.objectContaining({ page: 3 })]) }));
  it("spots that it is an unfilled template", () => {
    expect(r.checks.find((c) => c.id === "blanks")!.found).toBe(false);
    expect(r.cost).toBeNull();
    expect(r.stamp).toBe("Return for changes");
  });
});

describe("timeline screen", () => {
  it("separates rushed from realistic", () => {
    expect(screen(50, 6)).toMatchObject({ verdict: "risky", outside: false });
    expect(screen(5, 18)).toMatchObject({ verdict: "feasible" });
  });
  it("says when there is nothing to compare with", () => expect(screen(643, 36)!.outside).toBe(true));
  it("needs both figures", () => { expect(screen(0, 5)).toBeNull(); expect(screen(NaN, 5)).toBeNull(); });
  it("beats the obvious guess", () => expect(evaluation.accuracy).toBeGreaterThan(evaluation.alwaysFeasible + 0.2));
});
