import type { PracticeCase } from "./data/cases";
import { RUBRIC, levelOf, BAND_NAMES } from "./data/event";
import { coachFor } from "./data/piCoach";
import { piTitle } from "./data/pis";

/* The script grader. It reads your transcript and fills in the 2026 judge's form the way a
   careful judge would listen: did you name each indicator and tie it to this case, is the plan
   specific (who, when, what it costs), did you weigh options, commit to a recommendation, and
   did both partners carry it. It's an estimate built from rules, not a real judge: every score
   comes with the line that earned it, and you can change any of them. */

export type Who = "a" | "b";
export type Part = "present" | "q1" | "q2";
export interface Line {
  who: Who;
  text: string;
  at: number; // ms from the start of the presentation
  part: Part;
}
export interface RowGrade {
  score: number;
  why: string;
  evidence?: string;
  tip?: string;
}
export interface Grade {
  rows: Record<string, RowGrade>; // keyed by RUBRIC id
  covered: string[]; // indicator codes you were heard covering
  stats: { words: number; wpm: number; fillers: number; share: Record<Who, number>; minutes: number; answered: Record<Who, boolean> };
  total: number;
}

const norm = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9$%' ]+/g, " ").replace(/\s+/g, " ")} `;
/** Crude stemming so "fairly" counts for "fairness" but "contractors" doesn't count as "contract". */
const stem = (w: string) => {
  for (const suf of ["nesses", "ness", "ities", "ity", "ingly", "ing", "edly", "ed", "ly", "ies", "es", "s"]) if (w.length - suf.length >= 4 && w.endsWith(suf)) return w.slice(0, -suf.length);
  return w;
};
const has = (text: string, phrase: string) => {
  const p = phrase.toLowerCase().trim();
  if (/[^a-z']/.test(p)) return norm(text).includes(` ${p} `) || (p.includes(" ") && norm(text).includes(p));
  const want = stem(p);
  return norm(text).split(" ").some((w) => w && stem(w) === want);
};
const count = (text: string, list: string[]) => list.reduce((n, p) => n + (has(text, p) ? 1 : 0), 0);
const sentences = (lines: Line[]) => lines.flatMap((l) => l.text.split(/(?<=[.!?])\s+/).map((t) => ({ ...l, text: t })));
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const cap = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));

const REASON = ["because", "so that", "which means", "this means", "that way", "as a result", "in order to", "since", "therefore"];
const SIGNPOST = ["indicator", "first", "second", "third", "fourth", "fifth", "next", "another", "finally", "moving on"];
const WHO = ["manager", "team", "director", "owner", "staff", "employees", "we will", "we'll", "hr", "department", "supervisor", "trainer", "committee", "officer"];
const WHEN = ["by", "within", "week", "weeks", "month", "months", "quarter", "day", "days", "monday", "first step", "timeline", "deadline", "phase", "immediately", "next season"];
const COST = ["cost", "costs", "budget", "$", "dollars", "spend", "invest", "price", "save", "savings", "afford"];
const MEASURE = ["measure", "track", "goal", "target", "kpi", "survey", "feedback", "results", "metric", "reduce", "increase", "percent", "%", "rate", "review", "check in", "monitor"];
const WEIGH = ["option", "options", "alternative", "on the other hand", "however", "instead", "pros", "cons", "risk", "risks", "trade-off", "tradeoff", "compared", "versus", "downside", "upside", "but"];
const DECIDE = ["we recommend", "our recommendation", "we suggest", "we propose", "we should", "we would", "our plan", "we decided", "the best option", "we chose"];
const HEDGE = ["maybe", "might", "i guess", "kind of", "sort of", "not sure", "possibly"];
const FILLERS = ["um", "uh", "like", "you know", "basically", "literally", "so yeah"];
const OPEN = ["we recommend", "today we", "our recommendation", "thank you for", "we're here", "we are here", "good morning", "good afternoon", "hello"];
const CLOSE = ["to sum up", "in conclusion", "in summary", "to wrap up", "to conclude", "first step", "thank you", "any questions"];
const IDEA = ["pilot", "program", "partner with", "partnership", "app", "campaign", "training", "policy", "survey", "committee", "dashboard", "workshop", "loyalty", "audit", "certification", "hotline", "phase in"];

/** Words that belong to this case: the company, capitalised names and the numbers in it. */
function caseTerms(c: PracticeCase) {
  const all = [c.role, ...c.situation, c.task].join(" ");
  const caps = [...new Set((all.match(/\b[A-Z][A-Za-z']{3,}\b/g) ?? []).map((w) => w.toLowerCase()))].filter((w) => !["they", "this", "that", "their", "there", "the", "your", "several", "some", "many", "most", "once", "after", "before", "when", "while"].includes(w));
  const nums = [...new Set(all.match(/\d[\d,.]*%?/g) ?? [])];
  const company = c.title.toLowerCase();
  const judge = c.judge.toLowerCase();
  return { list: [company, ...company.split(" "), judge, ...caps], nums };
}

export function grade(c: PracticeCase, lines: Line[], opts: { minutes: number; plan?: Record<string, Who> }): Grade {
  const present = lines.filter((l) => l.part === "present");
  const all = lines.map((l) => l.text).join(" ");
  const talk = present.map((l) => l.text).join(" ");
  const ss = sentences(present);
  const terms = caseTerms(c);
  const rows: Record<string, RowGrade> = {};
  const covered: string[] = [];

  // the five indicators
  c.pis.forEach((code, i) => {
    const id = RUBRIC[i].id;
    const { keys } = coachFor(code);
    const title = piTitle(code);
    const titleWords = title.toLowerCase().split(/\W+/).filter((w) => w.length > 4);
    let best: { s: string; rank: number; who: Who } | null = null;
    let totalHits = 0;
    const flags = { tied: false, reasoned: false, signposted: false };
    ss.forEach((s, k) => {
      const hits = count(s.text, keys);
      if (!hits) return;
      totalHits += hits;
      // judge the point as a whole: the sentence that names it plus the one after, where the reason usually is
      const around = s.text + " " + (ss[k + 1]?.text ?? "");
      const tied = count(around, terms.list) > 0 || terms.nums.some((n) => around.includes(n));
      const reasoned = count(around, REASON) > 0;
      const signposted = count(s.text, SIGNPOST) > 0 || titleWords.filter((w) => has(s.text, w)).length >= Math.min(2, titleWords.length);
      flags.tied ||= tied;
      flags.reasoned ||= reasoned;
      flags.signposted ||= signposted;
      const rank = hits + (tied ? 1 : 0) + (reasoned ? 1 : 0) + (signposted ? 1 : 0);
      if (!best || rank > best.rank) best = { s: s.text, rank, who: s.who };
    });
    let score = 2;
    let why = "We didn't hear this indicator. A judge can only score what you say out loud.";
    let tip: string | undefined = `Name it ("${title}"), explain it in your own words, then tie it to one fact from the case.`;
    const b = best as { s: string; rank: number; who: Who } | null;
    if (b) {
      covered.push(code);
      if (totalHits >= 3 && flags.tied && flags.reasoned && flags.signposted) {
        score = 10;
        why = "Named, explained, tied to this case and backed with a reason.";
        tip = undefined;
      } else if (totalHits >= 2 && flags.tied) {
        score = flags.reasoned ? 9 : 8;
        why = "Covered and connected to the case.";
        tip = !flags.signposted ? "Say the indicator's name so the judge can tick it." : !flags.reasoned ? "Add a \"because…\" so it's clear why it matters." : "Go one step deeper: what would you actually do because of it?";
      } else {
        score = totalHits >= 2 ? 6 : 5;
        why = "Mentioned, but not really applied to this business.";
        tip = "Connect it to something specific in the case: the company, a number, a person's role.";
      }
      if (opts.plan?.[code] && opts.plan[code] !== b.who) why += " (Your partner covered this one, not the person you planned.)";
    }
    rows[id] = { score, why, evidence: b?.s, tip };
  });

  // solution
  const newNums = (talk.match(/\$?\d[\d,.]*%?/g) ?? []).filter((n) => !terms.nums.includes(n.replace("$", "")));
  const ideas = count(talk, IDEA);
  const uniq = 3 + Math.min(2, ideas) + Math.min(2, new Set(newNums).size) + (count(talk, ["we'd call it", "named", "nobody", "new idea"]) ? 1 : 0);
  rows.unique = { score: cap(uniq, 8), why: ideas || newNums.length ? `Heard ${ideas} concrete idea${ideas === 1 ? "" : "s"} and ${new Set(newNums).size} number${new Set(newNums).size === 1 ? "" : "s"} of your own.` : "No specific idea of your own came through.", tip: uniq < 7 ? "Bring one idea the judge hasn't heard all day, and give it a number: a target, a cost or a date." : undefined, evidence: ss.find((s) => count(s.text, IDEA))?.text };
  const w = count(talk, WHO) > 0, wh = count(talk, WHEN) > 0, co = count(talk, COST) > 0;
  rows.practical = { score: cap(2 + (w ? 2 : 0) + (wh ? 2 : 0) + (co ? 2 : 0), 8), why: `Who does it: ${w ? "yes" : "no"}. By when: ${wh ? "yes" : "no"}. What it costs: ${co ? "yes" : "no"}.`, tip: w && wh && co ? undefined : "Say who does each step, by when, and roughly what it costs.", evidence: ss.find((s) => count(s.text, WHEN) && count(s.text, WHO))?.text };
  const m = count(talk, MEASURE);
  rows.effective = { score: cap(2 + Math.min(6, m * 1.5), 8), why: m ? "You said how you'd know it worked." : "Nothing about how you'd measure success.", tip: m >= 3 ? undefined : "Name the result you expect and how you'll measure it (a target, a survey, a rate).", evidence: ss.find((s) => count(s.text, MEASURE))?.text };

  // career competencies
  const weigh = count(talk, WEIGH);
  rows.critical = { score: cap(1 + Math.min(5, weigh), 6), why: weigh >= 3 ? "You weighed options and risks out loud." : "We barely heard you compare options.", tip: weigh >= 4 ? undefined : "Weigh at least two options and say why you chose one.", evidence: ss.find((s) => count(s.text, WEIGH) >= 2)?.text };
  const tw = words(all);
  const mins = Math.max(0.5, opts.minutes);
  const wpm = Math.round(tw / mins);
  const fill = FILLERS.reduce((n, f) => n + (norm(all).split(` ${f} `).length - 1), 0);
  const opened = count(present.slice(0, 3).map((l) => l.text).join(" "), OPEN) > 0;
  const closed = count(present.slice(-4).map((l) => l.text).join(" "), CLOSE) > 0;
  let comm = 3 + (wpm >= 110 && wpm <= 175 ? 1 : 0) + (fill / Math.max(1, tw) < 0.02 ? 1 : 0) + (opened && closed ? 1 : 0);
  if (tw < 150) comm = Math.min(comm, 2);
  rows.communication = { score: cap(comm, 6), why: `${wpm} words a minute${wpm < 110 ? " (a bit slow)" : wpm > 175 ? " (rushed)" : ""}, ${fill} filler word${fill === 1 ? "" : "s"}, ${opened ? "clear opening" : "no clear opening"}, ${closed ? "clear close" : "no clear close"}.`, tip: comm >= 6 ? undefined : "Open with your answer, close with the first step, and keep a steady pace." };
  const dec = count(talk, DECIDE), hedge = count(talk, HEDGE);
  rows.decision = { score: cap(1 + Math.min(3, dec * 1.5) + (count(talk, REASON) ? 1 : 0) + (hedge <= 1 ? 1 : 0), 6), why: dec ? `You committed to a recommendation${hedge > 1 ? ", but hedged a few times" : ""}.` : "We never heard a clear recommendation.", tip: dec && hedge <= 1 ? undefined : "Say \"We recommend…\" and stand behind it; drop the \"maybe\".", evidence: ss.find((s) => count(s.text, DECIDE))?.text };

  // overall: both partners, time, answering
  const share: Record<Who, number> = { a: 0, b: 0 };
  lines.forEach((l) => (share[l.who] += words(l.text)));
  const tot = Math.max(1, share.a + share.b);
  const answered: Record<Who, boolean> = { a: lines.some((l) => l.part !== "present" && l.who === "a"), b: lines.some((l) => l.part !== "present" && l.who === "b") };
  const balanced = Math.min(share.a, share.b) / tot >= 0.3;
  let overall = 3 + (balanced ? 2 : 0) + (answered.a && answered.b ? 2 : 0) + (opts.minutes >= 8 ? 1 : 0);
  if (!answered.a || !answered.b) overall = Math.min(overall, 5);
  rows.overall = {
    score: cap(overall, 8),
    why: `Split ${Math.round((share.a / tot) * 100)}/${Math.round((share.b / tot) * 100)}; ${answered.a && answered.b ? "both of you answered a question" : "only one of you answered questions"}; ${opts.minutes.toFixed(1)} minutes used.`,
    tip: balanced && answered.a && answered.b ? undefined : "Split the talking close to half and half, and make sure each of you answers one of the judge's questions.",
  };

  const total = RUBRIC.reduce((s, r) => s + (rows[r.id]?.score ?? 0), 0);
  return { rows, covered, stats: { words: tw, wpm, fillers: fill, share: { a: share.a / tot, b: share.b / tot }, minutes: opts.minutes, answered }, total };
}

/** Which indicators have been heard so far, for the live checklist. */
export function heardSoFar(c: PracticeCase, lines: Line[]) {
  const text = lines.filter((l) => l.part === "present").map((l) => l.text).join(" ");
  return c.pis.filter((code) => count(text, coachFor(code).keys) > 0);
}

export const levelName = (score: number, max: number) => BAND_NAMES[levelOf(score, max)];
