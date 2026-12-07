import type { PracticeCase } from "../data/cases";
import { RUBRIC } from "../data/event";
import { clustersFor } from "../data/piConceptGraph";
import { coachFor } from "../data/piCoach";
import { piTitle } from "../data/pis";
import type { Level } from "../level";
import { grade, type Grade, type Line, type Who } from "../grader";
import { extractEntities } from "../grader/entities";
import { count, has, hits, norm, words } from "../grader/text";

/* The judge's brain. No network, no API key: a decision tree that runs in the browser and
   behaves like a trained BLTDM judge at three levels of toughness.

   1. Listening (reactTo): every new line you say goes down the tree. It acknowledges an
      indicator the first time it hears it, notes the numbers you bring, frowns at hedging,
      and, at State and ICDC, cuts in when an indicator is still missing halfway through or
      when one partner has held the floor too long.
   2. Asking (pickQuestions): when you finish, it grades what it heard so far and turns the
      weakest parts of the form into questions about THIS case. District asks the case's own
      two questions; State swaps one for a probe at your weakest spot; ICDC asks two probes,
      a stress test, and aims one at the quieter partner.
   3. Weighing answers (judgeAnswers): each question knows what it was probing for, so the
      answer is checked for exactly that, tied to the case, with enough substance.
   4. The verdict (closing): a short spoken summary like a judge gives at the end: your
      strongest row, the one fix worth the most points, and how it reads at your level. */

export type Mood = "yes" | "no" | null;
export interface Reaction {
  say: string | null;
  mood: Mood;
}

export type Probe = "pi" | "cost" | "measure" | "risk" | "decide" | "unique" | "stress" | "scripted";
export interface JudgeQ {
  text: string;
  probe: Probe;
  /** what a good answer contains */
  keys: string[];
  /** a question aimed at one partner */
  to?: Who;
  /** the indicator a "pi" probe is about */
  code?: string;
}

export interface AnswerCheck {
  q: JudgeQ;
  answered: boolean;
  hit: boolean;
  grounded: boolean;
  note: string;
}

/* ---------------- shared bits ---------------- */

const HEDGE = ["maybe", "i guess", "kind of", "sort of", "not sure", "possibly", "i think maybe", "probably"];
const COST = ["cost", "costs", "budget", "$", "dollars", "spend", "invest", "afford", "per month", "per year", "save", "savings"];
const MEASURE = ["measure", "track", "goal", "target", "kpi", "survey", "metric", "percent", "%", "rate", "benchmark", "results", "within", "by the end"];
const RISK = ["risk", "if it fails", "backup", "plan b", "contingency", "worst case", "downside", "liability", "lawsuit", "mitigate", "if that happens"];
const DECIDE = ["we recommend", "first", "the most important", "priority", "we would start", "because", "tomorrow", "right away"];
const UNIQUE = ["unlike", "different", "no one else", "nobody else", "new", "our own", "we call it", "named", "pilot", "partner with"];
const WHOWHEN = ["manager", "owner", "hr", "team", "staff", "week", "month", "day", "quarter", "by"];

const short = (code: string) => {
  const cl = clustersFor(code)[0];
  if (cl) return cl.name.split(/,| and /i)[0].trim().toLowerCase();
  const t = piTitle(code) || code;
  return t.length > 48 ? `${t.slice(0, 46).replace(/\s+\S*$/, "")}…` : t.toLowerCase();
};
const title = (code: string) => piTitle(code) || code;
const company = (c: PracticeCase) => c.title;
const pick = <T,>(xs: readonly T[], seed: number) => xs[Math.abs(seed) % xs.length];

/** Which of the case's indicators the transcript names, in the order it first named them. */
function piOrder(c: PracticeCase, text: string): string[] {
  const n = norm(text);
  return c.pis.filter((code) => {
    const cl = clustersFor(code);
    return cl.some((x) => x.canonical.some((p) => has(n, p)) || x.colloquial.some((p) => has(n, p))) || count(n, coachFor(code).keys) >= 2;
  });
}

/* ---------------- 1. listening ---------------- */

export interface ListenState {
  acked: Set<string>;
  lastSaidAt: number;
  cutIns: number;
  /** who has had the floor, and since when (ms into the round) */
  floor: { who: Who; since: number } | null;
  nodded: number;
}
export const freshListen = (): ListenState => ({ acked: new Set(), lastSaidAt: -1e9, cutIns: 0, floor: null, nodded: 0 });

const GAP: Record<Level, number> = { district: 22_000, state: 16_000, icdc: 12_000 };
const NOD = ["Mm-hm.", "Go on.", "I'm following.", "Okay.", "Right."];

/**
 * A new line arrived during the presentation. Walks the tree and returns what the judge says
 * (or null to keep listening) and their face. Mutates `st` to remember what's been acknowledged.
 */
export function reactTo(st: ListenState, c: PracticeCase, lines: Line[], line: Line, level: Level, names: Record<Who, string>): Reaction {
  const t = line.at;
  const present = lines.filter((l) => l.part === "present");
  const all = present.map((l) => l.text).join(" ");
  const n = norm(line.text);

  // who has the floor
  if (!st.floor || st.floor.who !== line.who) st.floor = { who: line.who, since: t };

  const quiet = t - st.lastSaidAt < GAP[level];
  const say = (s: string | null, mood: Mood): Reaction => {
    if (s) st.lastSaidAt = t;
    return { say: s, mood };
  };

  // ICDC / State: cut in when an indicator is still missing past the halfway mark
  const heard = piOrder(c, all);
  const half = level === "icdc" ? 6 * 60_000 : 8 * 60_000;
  if (level !== "district" && st.cutIns === 0 && t > half && heard.length < 3) {
    const missing = c.pis.find((p) => !heard.includes(p));
    if (missing) {
      st.cutIns++;
      return say(`Sorry to stop you. Before you go on, where does ${short(missing)} fit in for ${company(c)}?`, "no");
    }
  }
  // ICDC: one partner has held the floor for three minutes straight
  if (level === "icdc" && st.cutIns < 2 && st.floor && t - st.floor.since > 3 * 60_000) {
    const other: Who = st.floor.who === "a" ? "b" : "a";
    st.cutIns++;
    st.floor = { who: other, since: t };
    return say(`I'd like to hear from ${names[other]} on this.`, null);
  }

  // a new indicator, heard for the first time
  const fresh = piOrder(c, line.text).filter((p) => !st.acked.has(p));
  if (fresh.length) {
    fresh.forEach((p) => st.acked.add(p));
    if (level === "icdc") return say(quiet ? null : "Mm-hm.", "yes");
    const lead = level === "district" ? pick(["Okay,", "Good,", "Right,"], t) : pick(["Good.", "Okay."], t);
    return say(quiet && level === "state" ? null : `${lead} ${short(fresh[0])}.`, "yes");
  }

  // hedging: a judge's face drops
  if (count(n, HEDGE) >= 2 || (count(n, HEDGE) >= 1 && level === "icdc")) {
    if (level === "icdc" && !quiet) return say("You sound unsure. Which is it?", "no");
    return say(null, "no");
  }

  // a number of their own: the judge notes it
  const money = line.text.match(/\$\s?\d[\d,.]*(?:\s?(?:k|thousand|million))?/i);
  if (money && !quiet && level !== "icdc") return say(`Noted, ${money[0].replace(/\s+/g, "")}.`, "yes");

  // otherwise, an occasional nod so it doesn't feel like talking to a wall
  if (!quiet && words(all) > 40) {
    st.nodded++;
    return say(level === "icdc" && st.nodded % 2 ? null : pick(NOD, st.nodded + t), "yes");
  }
  return { say: null, mood: null };
}

/* ---------------- 2. asking ---------------- */

interface Gap {
  probe: Probe;
  severity: number;
  code?: string;
}

function gaps(c: PracticeCase, g: Grade): Gap[] {
  const out: Gap[] = [];
  const pct = (id: string) => {
    const max = RUBRIC.find((r) => r.id === id)?.max ?? 1;
    return (g.rows[id]?.score ?? 0) / max;
  };
  RUBRIC.filter((r) => r.group === "pi").forEach((r, k) => {
    const code = c.pis[k];
    if (code) out.push({ probe: "pi", code, severity: (1 - pct(r.id)) * 1.25 });
  });
  out.push({ probe: "cost", severity: 1 - pct("practical") });
  out.push({ probe: "measure", severity: 1 - pct("effective") });
  out.push({ probe: "risk", severity: 1 - pct("critical") });
  out.push({ probe: "decide", severity: 1 - pct("decision") });
  out.push({ probe: "unique", severity: (1 - pct("unique")) * 0.8 });
  return out.sort((a, b) => b.severity - a.severity);
}

function probeQ(c: PracticeCase, gap: Gap, level: Level, missed: boolean): JudgeQ {
  const e = extractEntities(c);
  const co = company(c);
  const who = e.stakeholders[0] ?? "your staff";
  const money = e.money[0] ? `$${e.money[0]}` : null;
  switch (gap.probe) {
    case "pi": {
      const code = gap.code!;
      const cl = clustersFor(code);
      const keys = [...cl.flatMap((x) => [...x.canonical, ...x.colloquial, ...x.remedyKeys]), ...coachFor(code).keys];
      const text = missed
        ? level === "icdc"
          ? `You didn't touch on ${short(code)}. If I'm the ${c.judge} at ${co}, why should that matter to me, and what would you actually do about it?`
          : `I didn't hear much about ${short(code)}. How does it apply to ${co}?`
        : level === "icdc"
          ? `You mentioned ${short(code)}. Walk me through exactly how it affects ${who} here, and what you'd put in place.`
          : `Can you say more about ${short(code)} and how it applies to our situation?`;
      return { text, probe: "pi", code, keys: keys.length ? keys : title(code).toLowerCase().split(/\W+/).filter((w) => w.length > 4) };
    }
    case "cost":
      return { text: level === "icdc" ? `What will your plan cost ${co}${money ? `, given the ${money} in front of us` : ""}, and who exactly is responsible for each step?` : "What would your plan cost, and who would be in charge of it?", probe: "cost", keys: [...COST, ...WHOWHEN] };
    case "measure":
      return { text: level === "icdc" ? "Six months from now, what number tells me this worked? How will you track it?" : "How would you know your plan is working?", probe: "measure", keys: MEASURE };
    case "risk":
      return { text: level === "icdc" ? "What's the biggest risk in your plan, and what do you do if it happens?" : "Is there any risk in your plan we should think about?", probe: "risk", keys: RISK };
    case "decide":
      return { text: "If you could only do one thing tomorrow morning, which would it be, and why?", probe: "decide", keys: DECIDE };
    case "unique":
      return { text: `What makes your idea different from what any other company in ${co}'s spot would do?`, probe: "unique", keys: UNIQUE };
    default:
      return { text: `Say I only approve half the budget. What do you cut, and what has to stay?`, probe: "stress", keys: [...DECIDE, ...COST, "cut", "keep", "stay", "essential", "phase"] };
  }
}

/** The judge's two questions, chosen from what was (and wasn't) said. */
export function pickQuestions(c: PracticeCase, lines: Line[], level: Level, names: Record<Who, string>): JudgeQ[] {
  const scripted: JudgeQ[] = c.questions.map((text) => ({ text, probe: "scripted", keys: [] }));
  if (level === "district") return scripted.slice(0, 2);

  const present = lines.filter((l) => l.part === "present");
  const g = grade(c, present, { minutes: Math.max(1, (present.at(-1)?.at ?? 60_000) / 60_000) });
  const heard = new Set(piOrder(c, present.map((l) => l.text).join(" ")));
  const list = gaps(c, g);
  const qs: JudgeQ[] = [];
  const top = list[0];

  if (level === "state") {
    qs.push(scripted[0]);
    qs.push(probeQ(c, top, level, top.probe === "pi" && !heard.has(top.code!)));
  } else {
    qs.push(probeQ(c, top, level, top.probe === "pi" && !heard.has(top.code!)));
    // second: the next gap of a different kind, or a stress test if everything else is strong
    const second = list.find((x) => x.probe !== top.probe && x.severity > 0.35);
    qs.push(second ? probeQ(c, second, level, second.probe === "pi" && !heard.has(second.code!)) : probeQ(c, { probe: "stress", severity: 0 }, level, false));
  }

  // aim one question at the quieter partner, like real judges do
  const share = g.stats.share;
  if (Math.min(share.a, share.b) < 0.35 && present.length) {
    const quiet: Who = share.a < share.b ? "a" : "b";
    const k = qs.length - 1;
    qs[k] = { ...qs[k], to: quiet, text: `${names[quiet]}, ${qs[k].text.charAt(0).toLowerCase()}${qs[k].text.slice(1)}` };
  }
  return qs;
}

/* ---------------- 3. weighing answers ---------------- */

export function judgeAnswers(c: PracticeCase, qs: JudgeQ[], lines: Line[]): AnswerCheck[] {
  const e = extractEntities(c);
  const caseWords = [...e.company, ...e.stakeholders, ...e.money, ...e.dispute].filter(Boolean);
  return qs.map((q, i) => {
    const part = i === 0 ? "q1" : "q2";
    const said = lines.filter((l) => l.part === part);
    const text = said.map((l) => l.text).join(" ");
    const w = words(text);
    const answered = w >= 6;
    const keyHits = q.keys.length ? hits(text, q.keys) : [];
    const hit = q.probe === "scripted" ? w >= 25 : keyHits.length >= (q.probe === "pi" ? 2 : 1) && w >= 15;
    const grounded = caseWords.some((x) => has(text, x));
    const rightPerson = !q.to || said.some((l) => l.who === q.to);
    let note: string;
    if (q.probe === "scripted" && answered && !hit) note = "A thin answer. Answer the question in your first sentence, give one reason, then tie it to a fact from the case.";
    else if (!answered) note = "No real answer came through. Even a short, direct answer beats silence: answer first, then give one reason.";
    else if (!rightPerson) note = "The judge asked one partner by name and the other answered. At ICDC that reads as one person carrying the team.";
    else if (hit && grounded) note = `Strong: you answered what was asked${keyHits.length ? ` (${keyHits.slice(0, 2).map((k) => `"${k}"`).join(", ")})` : ""} and tied it to the case.`;
    else if (hit) note = "You answered the question, but in general terms. Name the company, a person or a number from the case in your answer.";
    else note = pick(
      [
        `This question was probing ${q.probe === "pi" && q.code ? short(q.code) : q.probe === "cost" ? "cost and who's responsible" : q.probe === "measure" ? "how you'd measure success" : q.probe === "risk" ? "risk and a backup plan" : "a clear decision"}, and the answer drifted. Answer the exact question in your first sentence.`,
      ],
      i,
    );
    return { q, answered, hit: hit && rightPerson, grounded, note };
  });
}

/* ---------------- 4. the verdict ---------------- */

export function closing(c: PracticeCase, g: Grade, level: Level, checks: AnswerCheck[]): string {
  const rows = RUBRIC.map((r) => ({ r, pct: (g.rows[r.id]?.score ?? 0) / r.max }));
  const best = [...rows].sort((a, b) => b.pct - a.pct)[0];
  // the fix worth the most points: lost points, weighted toward indicators (they're half the form)
  const fix = [...rows].sort((a, b) => (1 - b.pct) * b.r.max - (1 - a.pct) * a.r.max)[0];
  const answeredWell = checks.filter((c) => c.hit).length;
  const pct = g.total / 100;
  const bar = level === "icdc" ? 0.85 : level === "state" ? 0.78 : 0.7;
  const label = (id: string, lbl: string) => {
    if (!id.startsWith("pi")) return lbl.toLowerCase();
    const code = c.pis[Number(id.slice(2)) - 1];
    return code ? `the indicator on ${short(code)}` : "one of the indicators";
  };
  const firstSentence = (t?: string) => (t ?? "be more specific to the case").replace(/^To score higher: /, "").split(/(?<=[.;])\s/)[0].replace(/[.;]$/, "");

  const open = pct >= bar ? "Thank you both. That was a strong presentation." : pct >= bar - 0.15 ? "Thank you both. There's a good plan in there." : "Thank you both for your work today.";
  const strength = best.pct >= 0.7 ? ` Your best part was ${label(best.r.id, best.r.label)}.` : "";
  const nextUp = fix.pct < 0.8 ? ` The biggest gain from here is ${label(fix.r.id, fix.r.label)}: ${firstSentence(g.rows[fix.r.id]?.tip).replace(/^./, (x) => x.toLowerCase())}` : "";
  const qa = checks.length ? ` On my questions, ${answeredWell === checks.length ? "you answered both directly" : answeredWell ? "one answer landed and one drifted" : "neither answer really addressed what I asked"}.` : "";
  const lvl =
    pct >= bar
      ? level === "icdc"
        ? " That would hold up in a finals room."
        : " That's the level that advances."
      : ` For ${level === "icdc" ? "ICDC" : level === "state" ? "State" : "Districts"}, I'd want to see about ${Math.round(bar * 100)} or more.`;
  return `${open}${strength}${qa}${nextUp.endsWith(".") ? nextUp : nextUp ? `${nextUp}.` : ""}${lvl}`.replace(/\s+/g, " ").trim();
}
