import type { PracticeCase } from "../data/cases";
import { BAND_NAMES, RUBRIC, levelOf } from "../data/event";
import { coachFor } from "../data/piCoach";
import { clustersFor, type DoctrineCluster } from "../data/piConceptGraph";
import { piTitle } from "../data/pis";
import { extractEntities, grounding, type CaseEntities } from "./entities";
import { cap, count, has, hits, norm, quote, sentences, words, type Line, type Sentence, type Who } from "./text";

/* The judge, as a script. No AI and no network: it reads your transcript and fills in the 2026
   BLTDM form the way a careful judge listens.

   Each performance indicator (10 points):
     0–4  doctrine: did you name the idea, in legal terms or plain words ("verbal deal over $500"
          counts for the statute of frauds), and cover its parts?
     0–4  grounding: within a sentence either side, did you tie it to THIS case: the company,
          its people, its numbers and dates, the dispute itself? A perfect definition with no
          case in it tops out at 7.
     0–2  remedy: did you say what to actually do about it?
   Then the solution (unique, practical, effective), the career competencies (critical
   thinking, communication, decision making) and the overall impression.

   Nothing is free: silence scores zero. Every row quotes the exact words that earned (or
   didn't earn) its points, with the time you said them, and a tip for what was missing. */

export type { Line, Part, Who } from "./text";
export { stamp } from "./text";

export interface RowGrade {
  score: number;
  why: string;
  /** the exact words from the transcript this row is judged on */
  evidence?: string;
  /** ms from the start of the presentation for the line quoted in `evidence` */
  at?: number;
  tip?: string;
}
export interface Grade {
  rows: Record<string, RowGrade>; // keyed by RUBRIC id
  covered: string[]; // indicator codes you were heard covering
  stats: { words: number; wpm: number; fillers: number; share: Record<Who, number>; minutes: number; answered: Record<Who, boolean> };
  total: number;
}

const REASON = ["because", "so that", "which means", "this means", "that way", "as a result", "in order to", "since", "therefore", "that's why"];
const SIGNPOST = ["first", "second", "third", "fourth", "fifth", "next", "another", "finally", "moving on", "step one", "then"];
const WHO = ["manager", "managers", "director", "owner", "staff", "hr", "department", "supervisor", "trainer", "committee", "officer", "counsel", "lawyer", "attorney", "we will", "we'll", "our team"];
const WHEN = ["within", "week", "weeks", "month", "months", "quarter", "day", "days", "monday", "friday", "first step", "timeline", "deadline", "phase", "immediately", "by the end", "next season", "starting"];
const COST = ["cost", "costs", "budget", "$", "dollars", "spend", "invest", "price", "save", "savings", "afford", "per"];
const MEASURE = ["measure", "track", "goal", "target", "kpi", "survey", "feedback", "metric", "reduce", "increase", "percent", "%", "rate", "monitor", "benchmark", "check in", "results"];
const IMPACT = ["customers will", "employees will", "drivers will", "staff will", "trust", "morale", "reputation", "loyalty", "retention", "lawsuit", "liability", "fines", "profit", "revenue"];
const WEIGH = ["option", "options", "alternative", "alternatively", "on the other hand", "however", "instead", "pros", "cons", "trade-off", "tradeoff", "compared", "versus", "downside", "upside", "while"];
const DIAGNOSE = ["the problem is", "the issue is", "the real issue", "root cause", "the main issue", "the risk is", "the question is", "what's really"];
const RISK = ["risk", "risks", "exposure", "liable", "liability", "lawsuit", "sued", "penalty", "fine", "fines", "violation"];
const DECIDE = ["we recommend", "our recommendation", "we suggest", "we propose", "we should", "our plan", "we decided", "the best option", "we chose", "you should"];
const HEDGE = ["maybe", "might", "i guess", "kind of", "sort of", "not sure", "possibly", "i think maybe"];
const FILLERS = ["um", "uh", "like", "you know", "basically", "literally", "so yeah", "i mean"];
const OPEN = ["we recommend", "today we", "our recommendation", "thank you for", "we're here", "we are here", "good morning", "good afternoon", "hello", "thanks for"];
const CLOSE = ["to sum up", "in conclusion", "in summary", "to wrap up", "to conclude", "first step", "thank you", "any questions", "next step"];
const IDEA = ["pilot", "program", "partner with", "partnership", "app", "campaign", "training", "policy", "survey", "committee", "dashboard", "workshop", "loyalty", "audit", "certification", "hotline", "phase in", "checklist", "handbook", "incentive"];

/* ---------------- performance indicators ---------------- */

interface PIResult {
  row: RowGrade;
  heard: boolean;
}

function scorePI(code: string, ss: Sentence[], e: CaseEntities, plan?: Record<string, Who>): PIResult {
  const title = piTitle(code) || code;
  const clusters: DoctrineCluster[] = clustersFor(code);
  const coach = coachFor(code);
  const canonical = clusters.flatMap((c) => c.canonical);
  const colloquial = clusters.flatMap((c) => c.colloquial);
  const remedyKeys = clusters.flatMap((c) => c.remedyKeys);
  const coachKeys = coach.keys;

  // which sentences are about this indicator?
  const rel = ss.filter((s) => {
    const n = norm(s.text);
    return canonical.some((p) => has(n, p)) || colloquial.some((p) => has(n, p)) || count(n, coachKeys) >= 2 || clusters.some((c) => c.elementKeys.some((k) => count(n, k) >= 2));
  });
  if (!rel.length)
    return {
      heard: false,
      row: {
        score: 0,
        why: "We never heard this indicator. A judge can only score what you say out loud.",
        tip: `Name it ("${title}"), explain it in your own words, then tie it to one fact from the case${clusters[0] ? `, and say what to do: ${clusters[0].remedies[0]}` : ""}.`,
      },
    };

  // the window: each relevant sentence plus one either side
  const idx = new Set<number>();
  rel.forEach((s) => [s.i - 1, s.i, s.i + 1].forEach((k) => k >= 0 && k < ss.length && idx.add(k)));
  const windowText = [...idx].sort((a, b) => a - b).map((k) => ss[k].text).join(" ");
  const relText = rel.map((s) => s.text).join(" ");

  // 1. doctrine (0–4)
  const canon = hits(relText, canonical);
  const coll = hits(relText, colloquial);
  const elems = clusters.flatMap((c) => c.elements.filter((_, k) => count(windowText, c.elementKeys[k]) > 0));
  const titleWords = title.toLowerCase().split(/\W+/).filter((w) => w.length > 5);
  const titleHit = titleWords.length > 0 && titleWords.filter((w) => has(relText, w)).length >= Math.min(2, titleWords.length);
  const doctrine = Math.min(4, canon.length * 1.0 + coll.length * 0.75 + Math.min(3, elems.length) * 0.75 + (titleHit ? 0.5 : 0) + (count(relText, coachKeys) >= 3 ? 0.5 : 0));

  // 2. grounding (0–4): the case within one sentence of the concept, judged on the best window
  const windows = rel.map((s) => [s.i - 1, s.i, s.i + 1].filter((k) => k >= 0 && k < ss.length).map((k) => ss[k].text).join(" "));
  const g = windows.map((w) => grounding(w, e)).sort((a, b) => b.points - a.points)[0];

  // 3. remedy (0–2): concrete steps, not just a word
  const rem = hits(windowText, remedyKeys);
  const remedy = rem.length >= 3 ? 2 : rem.length >= 1 ? 1 : 0;

  let raw = doctrine + g.points + remedy;
  const capped = g.points < 1 && raw > 7;
  if (g.points < 1) raw = Math.min(raw, 7); // a definition with no case in it tops out at 7
  const score = cap(raw, 10);

  // quote the sentence that carried it best
  const best = [...rel].sort((a, b) => {
    const rank = (s: Sentence) => hits(s.text, canonical).length * 2 + hits(s.text, colloquial).length + grounding(s.text, e).points + hits(s.text, remedyKeys).length * 0.5;
    return rank(b) - rank(a);
  })[0];

  const named = [...canon, ...coll].slice(0, 2);
  const parts: string[] = [];
  parts.push(named.length ? `You named the idea (${named.map((x) => `"${x}"`).join(", ")})` : "You touched on it without naming the concept");
  parts.push(g.points >= 3 ? `and tied it to the case (${g.found.slice(0, 3).join(", ")})` : g.points >= 1 ? `with a little of the case (${g.found.slice(0, 2).join(", ")})` : "but never tied it to the case");
  parts.push(remedy === 2 ? "and said what to do about it." : remedy === 1 ? "and hinted at a fix." : "with no concrete fix.");
  let why = `${parts.join(" ")} ${quote(best)}`;
  if (capped) why += " Capped at 7: an accurate definition, but no case facts beside it.";
  if (plan?.[code] && plan[code] !== best.who) why += " (Your partner covered this one, not the person you planned.)";

  const missedEls = clusters.flatMap((c) => c.elements).filter((el) => !elems.includes(el)).slice(0, 2);
  const tipParts: string[] = [];
  if (!named.length) tipParts.push(`use the term out loud (${canonical[0] ?? title})`);
  if (missedEls.length && doctrine < 4) tipParts.push(`cover ${missedEls.join(" and ")}`);
  if (g.points < 3) tipParts.push(`put a case fact right next to it (${[e.company[0]?.toUpperCase(), e.money[0] && `$${e.money[0]}`, e.stakeholders[0]].filter(Boolean).join(", ")})`);
  if (remedy < 2 && clusters[0]) tipParts.push(`finish with a fix: ${clusters[0].remedies[0]}`);
  const tip = tipParts.length ? `To score higher: ${tipParts.join("; ")}.` : undefined;

  return { heard: score >= 2, row: { score, why, evidence: best.text, at: best.at, tip } };
}

/* ---------------- the whole form ---------------- */

const firstWith = (ss: Sentence[], list: readonly string[], min = 1) => ss.find((s) => count(s.text, list) >= min);

export function grade(c: PracticeCase, lines: Line[], opts: { minutes: number; plan?: Record<string, Who> }): Grade {
  const clean = lines.filter((l) => l.text.trim());
  const present = clean.filter((l) => l.part === "present");
  const ss = sentences(present);
  const talk = present.map((l) => l.text).join(" ");
  const all = clean.map((l) => l.text).join(" ");
  const tw = words(all);
  const pw = words(talk);
  const e = extractEntities(c);
  const rows: Record<string, RowGrade> = {};
  const covered: string[] = [];
  const quiet = "Nothing was said, so there's nothing to score.";

  // indicators
  const piScores: number[] = [];
  RUBRIC.filter((r) => r.group === "pi").forEach((r, k) => {
    const code = c.pis[k];
    if (!code) return;
    const res = scorePI(code, ss, e, opts.plan);
    rows[r.id] = res.row;
    piScores.push(res.row.score);
    if (res.heard) covered.push(code);
  });

  const share: Record<Who, number> = { a: 0, b: 0 };
  clean.forEach((l) => (share[l.who] += words(l.text)));
  const tot = Math.max(1, share.a + share.b);
  const answered: Record<Who, boolean> = { a: clean.some((l) => l.part !== "present" && l.who === "a"), b: clean.some((l) => l.part !== "present" && l.who === "b") };
  const mins = Math.max(0.5, opts.minutes);
  const wpm = Math.round(tw / mins);
  const nAll = norm(all);
  const fill = FILLERS.reduce((n, f) => n + (nAll.split(` ${f} `).length - 1), 0);

  if (pw < 8) {
    // nothing (or next to nothing) was presented: no points for the solution or competencies
    for (const id of ["unique", "practical", "effective", "critical", "communication", "decision", "overall"]) rows[id] = { score: 0, why: quiet, tip: "Present your plan out loud: open with your recommendation, walk through each indicator, close with the first step." };
  } else {
    const short = pw < 60; // a sentence or two can't carry a whole solution

    // unique /8: ideas of your own, numbers you brought, aimed at this case
    const ideas = hits(talk, IDEA);
    const caseNums = new Set([...e.money, ...e.numbers]);
    const ownNums = [...new Set((norm(talk).match(/\b\d[\d.]*%?/g) ?? []).filter((x) => !caseNums.has(x)))];
    const g = grounding(talk, e);
    let uniq = Math.min(3, ideas.length * 1.5) + Math.min(2, ownNums.length) + (count(talk, ["we'd call it", "we call it", "named", "nobody else", "new idea", "unlike"]) ? 1 : 0) + Math.min(2, g.points / 2);
    if (short) uniq = Math.min(uniq, 3);
    const uLine = firstWith(ss, IDEA);
    rows.unique = {
      score: cap(uniq, 8),
      why: ideas.length ? `${ideas.length} idea${ideas.length === 1 ? "" : "s"} of your own (${ideas.slice(0, 3).join(", ")}), ${ownNums.length} number${ownNums.length === 1 ? "" : "s"} you brought. ${quote(uLine)}` : "No specific idea of your own came through.",
      evidence: uLine?.text,
      at: uLine?.at,
      tip: uniq < 7 ? "Bring one idea the judge hasn't heard all day, give it a name, and attach a number: a target, a cost or a date." : undefined,
    };

    // practical /8: who, when, what it costs, in steps
    const w = count(talk, WHO) > 0;
    const wh = count(talk, WHEN) > 0 || e.timelines.some((t) => has(talk, t));
    const co = count(talk, COST) > 0;
    const steps = count(talk, SIGNPOST) >= 2;
    let prac = (w ? 2 : 0) + (wh ? 2 : 0) + (co ? 2 : 0) + (steps ? 2 : 0);
    if (short) prac = Math.min(prac, 3);
    const pLine = ss.find((s) => count(s.text, WHEN) && count(s.text, WHO)) ?? firstWith(ss, WHEN) ?? firstWith(ss, WHO);
    rows.practical = {
      score: cap(prac, 8),
      why: `Who does it: ${w ? "yes" : "no"}. By when: ${wh ? "yes" : "no"}. What it costs: ${co ? "yes" : "no"}. In clear steps: ${steps ? "yes" : "no"}. ${quote(pLine)}`.trim(),
      evidence: pLine?.text,
      at: pLine?.at,
      tip: w && wh && co && steps ? undefined : "Say who does each step, by when, and roughly what it costs, in order: first, then, finally.",
    };

    // effective /8: how you'll know it worked, who it helps, and that it fixes this problem
    const m = count(talk, MEASURE);
    const imp = count(talk, IMPACT);
    const fix = e.dispute.filter((d) => has(talk, d)).length;
    let eff = Math.min(4, m * 1.25) + Math.min(2, imp) + Math.min(2, fix * 0.5);
    if (short) eff = Math.min(eff, 3);
    const eLine = firstWith(ss, MEASURE) ?? firstWith(ss, IMPACT);
    rows.effective = {
      score: cap(eff, 8),
      why: `${m ? "You said how you'd measure it" : "Nothing about measuring success"}; ${imp ? "you named who it affects" : "no stakeholder impact"}; ${fix >= 2 ? "and it answers the case's actual problem." : "and it barely touched the case's problem."} ${quote(eLine)}`.trim(),
      evidence: eLine?.text,
      at: eLine?.at,
      tip: eff >= 7 ? undefined : "Name the result you expect, how you'll measure it, and what changes for the people in the case.",
    };

    // critical thinking /6: diagnose, weigh, see the risk
    const diag = count(talk, DIAGNOSE) > 0;
    const weigh = count(talk, WEIGH);
    const risk = count(talk, RISK) > 0;
    let crit = (diag ? 2 : 0) + Math.min(3, weigh) + (risk ? 1 : 0);
    if (short) crit = Math.min(crit, 2);
    const cLine = firstWith(ss, DIAGNOSE) ?? firstWith(ss, WEIGH);
    rows.critical = {
      score: cap(crit, 6),
      why: `${diag ? "You named the real problem" : "You never said what the core problem is"}, ${weigh >= 2 ? "weighed options" : "barely compared options"}, ${risk ? "and saw the risk." : "and didn't mention the risk."} ${quote(cLine)}`.trim(),
      evidence: cLine?.text,
      at: cLine?.at,
      tip: crit >= 6 ? undefined : "Say what the real problem is, weigh at least two options out loud, and name the risk of each.",
    };

    // communication /6: pace, fillers, open, close, signposting
    const opened = count(present.slice(0, 3).map((l) => l.text).join(" "), OPEN) > 0;
    const closed = count(clean.slice(-4).map((l) => l.text).join(" "), CLOSE) > 0;
    const fillRate = fill / Math.max(1, tw);
    let comm = (opts.minutes > 0 && wpm >= 100 && wpm <= 180 ? 1 : 0) + (fillRate < 0.01 ? 2 : fillRate < 0.03 ? 1 : 0) + (opened ? 1 : 0) + (closed ? 1 : 0) + (count(talk, SIGNPOST) >= 2 ? 1 : 0);
    if (tw < 150) comm = Math.min(comm, short ? 1 : 3);
    const oLine = firstWith(ss, OPEN);
    rows.communication = {
      score: cap(comm, 6),
      why: `${wpm} words a minute${wpm < 100 ? " (slow)" : wpm > 180 ? " (rushed)" : ""}, ${fill} filler word${fill === 1 ? "" : "s"}, ${opened ? "clear opening" : "no clear opening"}, ${closed ? "clear close" : "no clear close"}. ${quote(oLine)}`.trim(),
      evidence: oLine?.text,
      at: oLine?.at,
      tip: comm >= 6 ? undefined : "Open with your answer, signpost each point, cut the fillers, and close with the first step.",
    };

    // decision making /6: commit, give the reason, don't hedge
    const dec = count(talk, DECIDE);
    const hedge = count(talk, HEDGE);
    let decide = dec ? Math.min(3, 1.5 + dec) + (count(talk, REASON) ? 2 : 0) + (hedge <= 1 ? 1 : 0) : 0;
    if (short) decide = Math.min(decide, 2);
    const dLine = firstWith(ss, DECIDE);
    rows.decision = {
      score: cap(decide, 6),
      why: dec ? `You committed to a recommendation${count(talk, REASON) ? " and gave the reason" : " but didn't say why"}${hedge > 1 ? ", though you hedged a few times" : ""}. ${quote(dLine)}` : "We never heard a clear recommendation.",
      evidence: dLine?.text,
      at: dLine?.at,
      tip: dec && hedge <= 1 && count(talk, REASON) ? undefined : 'Say "We recommend…", give the reason with "because", and drop the "maybe".',
    };

    // overall /8: both partners, the Q&A, the time, and how strong the indicators were
    const balanced = Math.min(share.a, share.b) / tot >= 0.3;
    const avgPI = piScores.length ? piScores.reduce((a, b) => a + b, 0) / piScores.length : 0;
    let overall = (balanced ? 2 : 0) + (answered.a && answered.b ? 2 : answered.a || answered.b ? 1 : 0) + (opts.minutes >= 8 ? 1 : 0) + (opened && closed ? 1 : 0) + (avgPI >= 8 ? 2 : avgPI >= 5 ? 1 : 0);
    if (short) overall = Math.min(overall, 2);
    if (avgPI < 3) overall = Math.min(overall, 3); // a smooth delivery of nothing isn't a strong impression
    const first = ss[0];
    rows.overall = {
      score: cap(overall, 8),
      why: `Split ${Math.round((share.a / tot) * 100)}/${Math.round((share.b / tot) * 100)}; ${answered.a && answered.b ? "both of you answered a question" : answered.a || answered.b ? "only one of you answered questions" : "no questions answered"}; ${opts.minutes.toFixed(1)} minutes used. ${quote(first)}`.trim(),
      evidence: first?.text,
      at: first?.at,
      tip: overall >= 7 ? undefined : "Split the talking close to half and half, make sure each of you answers one question, and use most of the time.",
    };
  }

  const total = RUBRIC.reduce((s, r) => s + (rows[r.id]?.score ?? 0), 0);
  return { rows, covered, stats: { words: tw, wpm: tw ? wpm : 0, fillers: fill, share: { a: share.a / tot, b: share.b / tot }, minutes: opts.minutes, answered }, total };
}

/** Which indicators have been heard so far, for the live checklist. */
export function heardSoFar(c: PracticeCase, lines: Line[]) {
  const text = norm(lines.filter((l) => l.part === "present").map((l) => l.text).join(" "));
  return c.pis.filter((code) => {
    const cl = clustersFor(code);
    return cl.some((x) => x.canonical.some((p) => has(text, p)) || x.colloquial.some((p) => has(text, p))) || count(text, coachFor(code).keys) >= 2;
  });
}

export const levelName = (score: number, max: number) => BAND_NAMES[levelOf(score, max)];
