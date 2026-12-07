import type { PracticeCase } from "../data/cases";
import { RUBRIC } from "../data/event";
import { clustersFor } from "../data/piConceptGraph";
import { coachFor } from "../data/piCoach";
import { piTitle } from "../data/pis";
import type { Level } from "../level";
import type { Grade, Line, Who } from "../grader";
import { extractEntities } from "../grader/entities";
import { count, has, hits, norm, words } from "../grader/text";

/* The judge's brain. No network, no API key: a decision tree that runs in the browser and
   behaves like a trained BLTDM judge at three levels of toughness.

   1. Listening (reactTo): every new line you say goes down the tree. It acknowledges an
      indicator the first time it hears it, notes the numbers you bring, frowns at hedging,
      and, at State and ICDC, cuts in when an indicator is still missing halfway through or
      when one partner has held the floor too long.
   2. Asking (pickQuestions): the two questions printed in the case's judge packet, asked in
      order after the presentation, the same at every level, just like competition.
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

const short = (code: string) => {
  const cl = clustersFor(code)[0];
  if (cl) return cl.name.split(/,| and /i)[0].trim().toLowerCase();
  const t = piTitle(code) || code;
  return t.length > 48 ? `${t.slice(0, 46).replace(/\s+\S*$/, "")}…` : t.toLowerCase();
};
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

/** The judge's questions: the two printed in the case's judge packet, asked after the
    presentation in order, at every level, exactly as at a real competition. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- same call shape as before; the packet decides
export function pickQuestions(c: PracticeCase, _lines?: Line[], _level?: Level, _names?: Record<Who, string>): JudgeQ[] {
  return c.questions.map((text) => ({ text, probe: "scripted" as const, keys: [] }));
}

/* ---------------- 3. weighing answers ---------------- */

/** `ai`: the AI judge's 0–10 per answer; when present it decides whether each answer landed. */
export function judgeAnswers(c: PracticeCase, qs: JudgeQ[], lines: Line[], ai?: number[]): AnswerCheck[] {
  const e = extractEntities(c);
  const caseWords = [...e.company, ...e.stakeholders, ...e.money, ...e.dispute].filter(Boolean);
  return qs.map((q, i) => {
    const part = i === 0 ? "q1" : "q2";
    const said = lines.filter((l) => l.part === part);
    const text = said.map((l) => l.text).join(" ");
    const w = words(text);
    const answered = w >= 6;
    const keyHits = q.keys.length ? hits(text, q.keys) : [];
    const aiScore = ai?.[i];
    const hit = aiScore !== undefined ? aiScore >= 6 : q.probe === "scripted" ? w >= 25 : keyHits.length >= (q.probe === "pi" ? 2 : 1) && w >= 15;
    const grounded = caseWords.some((x) => has(text, x));
    const rightPerson = !q.to || said.some((l) => l.who === q.to);
    let note: string;
    if (aiScore !== undefined && answered) note = aiScore >= 8 ? "Strong: a direct answer with sound reasoning, tied to the case." : aiScore >= 6 ? "Good answer. To make it great, give the reason with a \"because\" and name a fact from the case." : aiScore >= 3 ? "Partly answered. Answer the exact question in your first sentence, then give one reason tied to the case." : "This didn't really answer what was asked. Lead with a direct answer, then one reason.";
    else if (q.probe === "scripted" && answered && !hit) note = "A thin answer. Answer the question in your first sentence, give one reason, then tie it to a fact from the case.";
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
