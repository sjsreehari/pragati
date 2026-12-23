import { GUIDELINES, LEVELS, type Guideline } from "./guidelines";

/** A report as pages of text lines. Word files have no pages, so they are cut into parts. */
export type Report = { name: string; pages: string[][]; unit: "page" | "part" };

export type Evidence = { page: number; line: number; text: string };
export type Status = "covered" | "thin" | "mentioned" | "missing";
export type Section = { id: string; title: string; required: boolean; weight: number; status: Status; words: number; evidence: Evidence[]; fix: string };
export type Figure = { value: number; evidence: Evidence };
export type Check = { id: string; label: string; found: boolean; detail: string; evidence: Evidence[] };
export type Review = {
  name: string; unit: Report["unit"]; pages: number; words: number;
  score: number; level: (typeof LEVELS)[number]; stamp: string;
  sections: Section[]; cost: Figure | null; months: Figure | null; checks: Check[]; remarks: string[];
};

type Heading = Evidence & { depth: number; at: number };

const wordsIn = (s: string) => s.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
const CONTENTS = /\.{4,}|…{2,}\s*\d*$|\s\d{1,3}$/;
const THIN = 80;

/** Lines repeated on many pages are running headers and footers, not headings. */
function running(pages: string[][]): Set<string> {
  const seen = new Map<string, number>();
  for (const p of pages) for (const l of new Set(p.map(plain))) seen.set(l, (seen.get(l) ?? 0) + 1);
  const limit = Math.max(4, pages.length * 0.12);
  return new Set([...seen].filter(([, n]) => n >= limit).map(([l]) => l));
}
const plain = (l: string) => l.toLowerCase().replace(/\d+/g, "#").replace(/\s+/g, " ").trim();

/** Depth 1 for "3 Title" or capitals, 2 for "3.1 Title", and so on. 0 if the line is not a heading. */
export function headingDepth(raw: string): number {
  const line = raw.trim();
  if (line.length < 4 || line.length > 90 || CONTENTS.test(line) || /[;,]$/.test(line)) return 0;
  const letters = line.replace(/[^\p{L}]/gu, "");
  if (letters.length < 4 || letters.length / line.replace(/\s/g, "").length < 0.6) return 0;
  const words = line.split(/\s+/);
  if (words.length > 12) return 0;
  const num = line.match(/^(?:chapter|section)?\s*(\d{1,2}(?:\.\d{1,2}){0,3})[.):]?\s+(\p{L}.*)$/iu);
  if (num) return /^\p{Lu}/u.test(num[2]) && !/\.$/.test(line) ? num[1].split(".").filter((n) => n !== "0").length || 1 : 0;
  if (/[.?!]$/.test(line)) return 0;
  if (letters === letters.toUpperCase() && /\p{Lu}/u.test(letters)) return 1;
  const big = words.filter((w) => /^\p{Lu}/u.test(w)).length, small = words.filter((w) => /^(of|the|and|for|to|in|on|a|an|at|by|with|&)$/i.test(w)).length;
  return words.length >= 2 && words.length <= 8 && big + small >= words.length && big >= 2 ? 3 : 0;
}

const NUMBER = String.raw`(\d{1,3}(?:,\d{2,3})+(?:\.\d+)?|\d+(?:\.\d+)?)`;
const COST = new RegExp(String.raw`(?:(?:rs\.?|₹|inr|rupees)\s*)?${NUMBER}\s*(crores?|cr\b|lakhs?|lacs?)|(?:rs\.?|₹|inr)\s*${NUMBER}(?!\s*(?:crore|cr\b|lakh|lac))`, "gi");
const TIME = /(\d{1,3})\s*(?:\([a-z -]+\)\s*)?(months?|years?)\b/gi;

function findCost(lines: { text: string; page: number; line: number }[]): Figure | null {
  let best: (Figure & { rank: number }) | null = null;
  lines.forEach((l, i) => {
    for (const m of l.text.matchAll(COST)) {
      const n = Number((m[1] ?? m[3]).replace(/,/g, "")), unit = (m[2] ?? "").toLowerCase();
      const value = unit.startsWith("c") ? n : unit.startsWith("l") ? n / 100 : n / 1e7;
      if (!(value >= 0.01 && value < 1e6)) continue;
      const near = `${lines[i - 1]?.text ?? ""} ${l.text}`;
      const rank = (/(total|overall)[\w\s]{0,20}(project|capital)?[\w\s]{0,10}(cost|outlay)|\bTPC\b/i.test(near) ? 4 : 0) + (/(estimated|project) (cost|outlay)|budget/i.test(near) ? 2 : 0) + (/per (km|annum|year|month|unit|sq)|penalt|salary|turnover|deposit/i.test(near) ? -4 : 0);
      if (rank >= 2 && (!best || rank > best.rank || (rank === best.rank && value > best.value))) best = { value, rank, evidence: { page: l.page, line: l.line, text: l.text } };
    }
  });
  return best && { value: Math.round((best as Figure).value * 100) / 100, evidence: (best as Figure).evidence };
}

function findMonths(lines: { text: string; page: number; line: number }[]): Figure | null {
  let best: (Figure & { rank: number }) | null = null;
  lines.forEach((l, i) => {
    for (const m of l.text.matchAll(TIME)) {
      const value = Number(m[1]) * (m[2].toLowerCase().startsWith("y") ? 12 : 1);
      if (value < 1 || value > 180) continue;
      const near = `${lines[i - 1]?.text ?? ""} ${l.text}`;
      const rank = (/(construction|completion|implementation|execution) (period|time)|time ?line|period of completion/i.test(near) ? 4 : 0) + (/(to be )?completed? (in|within)|project (duration|period)|duration of/i.test(near) ? 3 : 0) + (/design (life|period)|return period|defect|maintenance|warranty|guarantee|traffic|concession|experience|curing|old\b|monsoon/i.test(near) ? -4 : 0);
      if (rank >= 3 && (!best || rank > best.rank)) best = { value, rank, evidence: { page: l.page, line: l.line, text: l.text } };
    }
  });
  return best && { value: (best as Figure).value, evidence: (best as Figure).evidence };
}

const STATES = /\b(north.?east(ern)?|assam|manipur|meghalaya|mizoram|nagaland|tripura|arunachal( pradesh)?|sikkim)\b/i;
const BLANK = /X{2,}(,X{2,})+|_{5,}|\.{12,}|…{4,}|\b(TBD|to be (filled|decided|confirmed))\b|\[(insert|name)[^\]]*\]|<(insert|name)[^>]*>/i;

export function review(report: Report): Review {
  const skip = running(report.pages);
  // A contents page is a list of headings, so it would make every section look present.
  const contents = new Set(report.pages.flatMap((p, i) => (p.slice(0, 8).some((l) => /^(table of )?contents$/i.test(l.trim())) || p.filter((l) => CONTENTS.test(l) && /\p{L}{4}/u.test(l)).length > Math.max(6, p.length * 0.4) || p.filter((l) => /^\d{1,2}\.\d{1,2}(\.\d{1,2})?\s+\p{L}/u.test(l)).length > Math.max(7, p.length * 0.4) ? [i] : [])));
  const lines = report.pages.flatMap((p, i) => contents.has(i) ? [] : p.map((text, line) => ({ text, page: i + 1, line })).filter((l) => !skip.has(plain(l.text))));
  const headings: Heading[] = lines.flatMap((l, at) => { const depth = headingDepth(l.text); return depth ? [{ ...l, depth, at }] : []; });

  const section = (g: Guideline): Section => {
    const own = headings.filter((h) => g.heading.test(h.text));
    const used = new Set<number>();
    const under = new Map<Heading, number>();
    let count = 0;
    for (const h of own) {
      const before = count;
      const next = headings.find((o) => o.at > h.at && o.depth <= h.depth && !g.heading.test(o.text));
      for (let i = h.at + 1; i < (next?.at ?? lines.length); i++) if (!used.has(i)) { used.add(i); count += wordsIn(lines[i].text); }
      under.set(h, count - before);
    }
    const mentions = own.length ? [] : lines.filter((l) => g.text.test(l.text));
    const status: Status = own.length ? (count >= THIN ? "covered" : "thin") : mentions.length >= 2 ? "mentioned" : "missing";
    const evidence = (own.length ? [...own].sort((a, b) => under.get(b)! - under.get(a)!) : mentions).slice(0, 3).map(({ page, line, text }) => ({ page, line, text }));
    return { id: g.id, title: g.title, required: g.required, weight: g.weight, status, words: count, evidence: status === "missing" ? [] : evidence, fix: g.fix };
  };

  const sections = GUIDELINES.map(section);
  const worth: Record<Status, number> = { covered: 1, thin: 0.6, mentioned: 0.35, missing: 0 };
  const needed = sections.filter((s) => s.required);
  const score = Math.round((needed.reduce((a, s) => a + s.weight * worth[s.status], 0) / needed.reduce((a, s) => a + s.weight, 0)) * 100);

  const cost = findCost(lines), months = findMonths(lines);
  const find = (re: RegExp) => lines.filter((l) => re.test(l.text));
  const ev = (l: Evidence[]) => l.slice(0, 3).map(({ page, line, text }) => ({ page, line, text }));
  const blanks = find(BLANK).filter((l) => !/=|\beqn?\b/i.test(l.text)), ne = find(STATES), tribal = find(/\b(tribal|tribes?|indigenous)\b/i), env = find(/environment(al)? (impact|clearance|management)|forest clearance|\bEIA\b/i), land = find(/land acquisition|right of way|\bROW\b/);
  const checks: Check[] = [
    { id: "blanks", label: "No blanks left to fill", found: !blanks.length, detail: blanks.length ? `${blanks.length} line${blanks.length === 1 ? " has" : "s have"} a blank or placeholder.` : "No placeholders found.", evidence: ev(blanks) },
    { id: "ne", label: "North East location or relevance", found: ne.length > 0, detail: ne.length ? `Named on ${new Set(ne.map((l) => l.page)).size} ${report.unit}s.` : "No North Eastern state is named.", evidence: ev(ne) },
    { id: "env", label: "Environmental clearance", found: env.length > 0, detail: env.length ? "Discussed in the report." : "Not discussed.", evidence: ev(env) },
    { id: "land", label: "Land", found: land.length > 0, detail: land.length ? "Discussed in the report." : "Land acquisition or right of way isn’t discussed.", evidence: ev(land) },
    { id: "tribal", label: "Tribal communities", found: tribal.length > 0, detail: tribal.length ? "Discussed in the report." : "Not discussed.", evidence: ev(tribal) },
  ];

  const order = [...sections].sort((a, b) => worth[a.status] - worth[b.status] || b.weight - a.weight);
  const remarks = [
    ...(blanks.length ? [`Fill in the blanks. ${blanks.length} line${blanks.length === 1 ? " still has a placeholder" : "s still have placeholders"}, starting on ${report.unit} ${blanks[0].page}.`] : []),
    ...order.filter((s) => s.status === "missing" && s.required).map((s) => s.fix),
    ...order.filter((s) => s.status === "mentioned" && s.required).map((s) => `Give “${s.title}” its own section. It is only mentioned in passing.`),
    ...order.filter((s) => s.status === "thin").map((s) => `Expand “${s.title}”. ${s.words < 5 ? "There is a heading with nothing under it." : `There are only ${s.words} words under its heading.`}`),
    ...(cost ? [] : ["State the total project cost clearly. No total could be found in the text."]),
    ...(months ? [] : ["State the completion period clearly. No project duration could be found in the text."]),
    ...order.filter((s) => s.status === "missing" && !s.required).map((s) => s.fix),
    ...checks.filter((c) => !c.found && c.id !== "blanks").map((c) => c.id === "ne" ? "Name the state and district the project serves." : c.id === "env" ? "Say whether environmental clearance is needed." : c.id === "land" ? "Say what land is needed and whether it is available." : "Say whether tribal communities are affected."),
  ];

  const level = LEVELS.find((l) => score >= l.from)!;
  // A report with no total cost, or full of blanks, isn't ready however many sections it has.
  const stamp = !cost || blanks.length >= 5 ? "Return for changes" : remarks.length && level.stamp === "Forward" ? "Forward with remarks" : level.stamp;

  return { name: report.name, unit: report.unit, pages: report.pages.length, words: report.pages.flat().reduce((a, l) => a + wordsIn(l), 0), score, level, stamp, sections, cost, months, checks, remarks };
}
