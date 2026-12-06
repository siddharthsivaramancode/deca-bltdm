import type { InstructionalAreaId } from "../types";
import { BLUEPRINT } from "./event";
import { PIS } from "./pis";
import { QUESTIONS } from "./questions";
import { VOCAB, type Term } from "./vocab";
import { BANK_A } from "./bankA";
import { BANK_B } from "./bankB";
import { BANK_C } from "./bankC";

/* Builds practice exams in the shape of the BMA cluster exam: questions spread across the
   instructional areas in the blueprint's proportions for your level. Hand-written scenario
   questions go in first; the rest are built from the word bank. */

export interface ExamQ {
  id: string;
  area: InstructionalAreaId;
  stem: string;
  choices: string[];
  answer: number;
  why: string;
}

type Level = "district" | "association" | "icdc";

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

function fromTerm(t: Term, style: number): ExamQ {
  const same = VOCAB.filter((x) => x.area === t.area && x !== t);
  const others = shuffle(same.length >= 3 ? same : VOCAB.filter((x) => x !== t)).slice(0, 3);
  const opts = shuffle([t, ...others]);
  const answer = opts.indexOf(t);
  if (style === 0) {
    return { id: `t-${t.term}-0`, area: t.area, stem: `Which term means: "${t.def}"?`, choices: opts.map((o) => o.term), answer, why: `${t.term}: ${t.def}.` };
  }
  return { id: `t-${t.term}-1`, area: t.area, stem: `Which best describes ${t.term.toLowerCase().startsWith("the ") ? t.term : `"${t.term}"`}?`, choices: opts.map((o) => o.def), answer, why: `${t.term}: ${t.def}.` };
}

const written: ExamQ[] = QUESTIONS.map((q) => ({
  id: q.id,
  area: (PIS.find((p) => p.code === q.piCode)?.area ?? "BL") as InstructionalAreaId,
  stem: q.stem,
  choices: [...q.choices],
  answer: q.answer,
  why: q.explanation,
}));
const BANK: ExamQ[] = [...BANK_A, ...BANK_B, ...BANK_C].map((q) => ({ ...q, choices: [...q.choices] }));
written.push(...BANK);

/** The same question with its choices in a fresh random order. */
function mix(q: ExamQ): ExamQ {
  const order = shuffle([0, 1, 2, 3].slice(0, q.choices.length));
  return { ...q, choices: order.map((k) => q.choices[k]), answer: order.indexOf(q.answer) };
}

/** How many hand-written questions there are, by area. */
export function bankSize(): number {
  return written.length;
}

/** `count` questions spread by the blueprint for `level`. */
export function buildExam(level: Level, count: number): ExamQ[] {
  const areas = Object.keys(BLUEPRINT) as InstructionalAreaId[];
  const weight = areas.map((a) => BLUEPRINT[a][level]);
  const sum = weight.reduce((s, w) => s + w, 0);
  // largest-remainder rounding so the areas add up to exactly `count`
  const raw = weight.map((w) => (w / sum) * count);
  const n = raw.map(Math.floor);
  let left = count - n.reduce((s, x) => s + x, 0);
  raw
    .map((r, i) => ({ i, rem: r - Math.floor(r) }))
    .sort((a, b) => b.rem - a.rem)
    .forEach(({ i }) => {
      if (left > 0) {
        n[i]++;
        left--;
      }
    });

  const out: ExamQ[] = [];
  areas.forEach((a, i) => {
    // written scenario questions first, then each word once, then each word asked the other way round
    const terms = shuffle(VOCAB.filter((t) => t.area === a));
    const style = terms.map(() => (Math.random() < 0.5 ? 0 : 1));
    const pool = [
      ...shuffle(written.filter((q) => q.area === a)),
      ...terms.map((t, k) => fromTerm(t, style[k])),
      ...terms.map((t, k) => fromTerm(t, 1 - style[k])),
    ];
    out.push(...pool.slice(0, n[i]));
  });
  // top up from anywhere if an area ran dry
  const used = new Set(out.map((q) => q.id));
  for (const t of shuffle(VOCAB)) {
    if (out.length >= count) break;
    const q = fromTerm(t, Math.random() < 0.5 ? 0 : 1);
    if (!used.has(q.id)) {
      out.push(q);
      used.add(q.id);
    }
  }
  return shuffle(out).slice(0, count).map(mix);
}

/** A short drill: `count` questions from one area, or blueprint-weighted across all of them. */
export function buildDrill(area: InstructionalAreaId | "mix", level: Level, count: number): ExamQ[] {
  if (area === "mix") return buildExam(level, count);
  const terms = shuffle(VOCAB.filter((t) => t.area === area));
  const pool = shuffle([
    ...written.filter((q) => q.area === area),
    ...terms.map((t, k) => fromTerm(t, k % 2)),
  ]);
  return pool.slice(0, count).map(mix);
}

/** How many questions an area can supply for a drill. */
export function drillSize(area: InstructionalAreaId): number {
  return written.filter((q) => q.area === area).length + VOCAB.filter((t) => t.area === area).length;
}
