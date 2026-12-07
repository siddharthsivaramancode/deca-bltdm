"use client";

import type { PracticeCase } from "../data/cases";
import { RUBRIC } from "../data/event";
import { piTitle } from "../data/pis";
import type { Grade, Line, RowGrade } from "../grader";
import { cap, quote, sentences, words, type Sentence } from "../grader/text";

/* The AI judge.

   Small model (everyone, phones included): a ~23 MB model trained on DECA BLTDM examples runs in
   the browser. For each performance indicator it reads every stretch of the presentation and
   scores how well that stretch covers the indicator for THIS case, the way the 2026 form does
   (doctrine + tied to the case + what to do). It also scores each answer to the judge's two
   packet questions. Nothing leaves the device.

   If the model can't load (very old browser, blocked storage), the script grader's form is
   kept as it is, so a round never fails. */

type Msg = { id: number; ok: boolean; scores?: number[]; error?: string };
let worker: Worker | null = null;
let seq = 0;
const waiting = new Map<number, (m: Msg) => void>();

function ask(type: "warm" | "score", pairs?: [string, string][]): Promise<number[]> {
  if (typeof window === "undefined" || typeof Worker === "undefined") return Promise.reject(new Error("no worker"));
  if (!worker) {
    worker = new Worker(new URL("./small.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (e: MessageEvent<Msg>) => {
      waiting.get(e.data.id)?.(e.data);
      waiting.delete(e.data.id);
    };
  }
  const id = ++seq;
  return new Promise((resolve, reject) => {
    waiting.set(id, (m) => (m.ok ? resolve(m.scores ?? []) : reject(new Error(m.error))));
    worker!.postMessage({ id, type, pairs });
  });
}

/** Start loading the model early (e.g. when the round starts) so scoring is quick at the end. */
export const warmJudge = () => ask("warm").catch(() => undefined);

/** One sentence about the case, in the shape the model was trained on. */
export function caseContext(c: PracticeCase) {
  const first = c.situation[0]?.split(/(?<=\.)\s/)[0] ?? "";
  return `${c.title}: ${c.hook}. ${first}`.split(/\s+/).slice(0, 45).join(" ");
}

/** Overlapping stretches of one or two sentences (the length the model was trained on): what a judge hears as one point. */
function windows(ss: Sentence[]) {
  const out: { text: string; at?: number; i: number }[] = [];
  const step = ss.length > 90 ? 2 : 1;
  for (let i = 0; i < ss.length; i += step) {
    const text = ss.slice(i, i + 2).map((s) => s.text).join(" ").split(/\s+/).slice(0, 90).join(" ");
    if (words(text) >= 4) out.push({ text, at: ss[i].at, i });
  }
  return out;
}

const band = (n: number) =>
  n >= 8
    ? "Clear, accurate and tied to this case, with a real fix."
    : n >= 5
      ? "The right idea, but thin on the case's facts or on what to actually do."
      : n >= 2
        ? "Vague or only partly right: a judge would want it named, explained and tied to the case."
        : "Not really covered.";

export interface AIResult {
  grade: Grade;
  /** 0–10 for each judge question's answer, in order */
  answers: number[];
  by: "small";
}

/**
 * Score a finished round with the small model. `local` is the script grader's form: its
 * solution, competency and delivery rows are kept, and its tips are reused; the indicator rows
 * and the answers come from the model.
 */
export async function aiGrade(c: PracticeCase, lines: Line[], local: Grade, questions: string[]): Promise<AIResult> {
  const ctx = caseContext(c);
  const present = lines.filter((l) => l.part === "present" && l.text.trim());
  const ws = windows(sentences(present));

  const piRows = RUBRIC.filter((r) => r.group === "pi");
  const pairs: [string, string][] = [];
  const index: { row: number; w: number }[] = [];
  piRows.forEach((_, k) => {
    const code = c.pis[k];
    if (!code) return;
    const a = `Indicator: ${piTitle(code) || code}. Case: ${ctx}`;
    ws.forEach((w, j) => {
      pairs.push([a, w.text]);
      index.push({ row: k, w: j });
    });
  });
  const answerText = questions.map((_, i) =>
    lines
      .filter((l) => l.part === (i === 0 ? "q1" : "q2"))
      .map((l) => l.text)
      .join(" ")
      .trim(),
  );
  const qStart = pairs.length;
  questions.forEach((q, i) => {
    if (answerText[i]) pairs.push([`Judge question: ${q} Case: ${ctx}`, answerText[i]]);
  });

  const scores = pairs.length ? await ask("score", pairs) : [];

  // each indicator: its best stretch, with a little credit for coming back to it well elsewhere
  const rows: Record<string, RowGrade> = { ...local.rows };
  const covered = new Set(local.covered);
  piRows.forEach((r, k) => {
    const code = c.pis[k];
    if (!code) return;
    const mine = index.map((x, n) => ({ ...x, s: scores[n] })).filter((x) => x.row === k).sort((a, b) => b.s - a.s);
    const best = mine[0];
    const second = mine.find((x) => best && Math.abs(x.w - best.w) >= 3);
    const raw = best ? best.s * 10 + (second && second.s > 0.5 ? (second.s - 0.5) * 2 : 0) : 0;
    const score = cap(raw, 10);
    const w = best ? ws[best.w] : undefined;
    const keep = local.rows[r.id];
    rows[r.id] = {
      score,
      why: w && score >= 2 ? `${band(score)} ${quote({ text: w.text, at: w.at ?? 0, who: "a", i: w.i } as Sentence)}` : band(score),
      evidence: w && score >= 2 ? w.text : undefined,
      at: w?.at,
      tip: score >= 9 ? undefined : keep?.tip,
    };
    if (score >= 4) covered.add(code);
    else covered.delete(code);
  });

  const answers = questions.map((_, i) => {
    if (!answerText[i]) return 0;
    const n = pairs.slice(0, qStart).length + questions.slice(0, i).filter((_, k) => answerText[k]).length;
    return Math.round((scores[n] ?? 0) * 10);
  });

  const total = RUBRIC.reduce((s, r) => s + (rows[r.id]?.score ?? 0), 0);
  return { grade: { ...local, rows, covered: [...covered], total }, answers, by: "small" };
}
