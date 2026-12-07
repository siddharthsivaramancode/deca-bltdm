import type { InstructionalAreaId } from "../types";
import { BLUEPRINT } from "./event";
import { PIS } from "./pis";
import { QUESTIONS } from "./questions";
import { VOCAB, type Term } from "./vocab";
import { BANK_A } from "./bankA";
import { BANK_B } from "./bankB";
import { BANK_C } from "./bankC";
import { BANK_D } from "./bankD";
import { BANK_E } from "./bankE";
import { BANK_F } from "./bankF";
import { BANK_G } from "./bankG";
import { BANK_H } from "./bankH";
import { BANK_I } from "./bankI";
import { BANK_J } from "./bankJ";

/* Builds practice exams in the shape of the BMA cluster exam: questions spread across the
   instructional areas in the blueprint's proportions for your level. Hand-written scenario
   questions go in first; the rest are built from the word bank.

   Every question that is served is recorded in localStorage so a run of quick tests or full
   exams never repeats an item until the whole pool has been used. Once the unseen pool is
   smaller than the test being built, the cycle starts over. */

export interface ExamQ {
  id: string;
  area: InstructionalAreaId;
  stem: string;
  choices: string[];
  answer: number;
  why: string;
}

type Level = "district" | "association" | "icdc";

/** Fisher-Yates shuffle: an unbiased copy of the array in random order. */
export function fisherYates<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function fromTerm(t: Term, style: number): ExamQ {
  const same = VOCAB.filter((x) => x.area === t.area && x !== t);
  const others = fisherYates(same.length >= 3 ? same : VOCAB.filter((x) => x !== t)).slice(0, 3);
  const opts = fisherYates([t, ...others]);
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
const BANK: ExamQ[] = [...BANK_A, ...BANK_B, ...BANK_C, ...BANK_D, ...BANK_E, ...BANK_F, ...BANK_G, ...BANK_H, ...BANK_I, ...BANK_J].map((q) => ({ ...q, choices: [...q.choices] }));
written.push(...BANK);

/** Every question an area can supply: written scenarios first, then both vocab directions. */
const pools = new Map<InstructionalAreaId, ExamQ[]>();
function poolFor(area: InstructionalAreaId): ExamQ[] {
  const cached = pools.get(area);
  if (cached) return cached;
  const terms = VOCAB.filter((t) => t.area === area);
  const styles = fisherYates(terms.map((_, k) => k % 2));
  const pool = [
    ...written.filter((q) => q.area === area),
    ...terms.map((t, k) => fromTerm(t, styles[k])),
    ...terms.map((t, k) => fromTerm(t, 1 - styles[k])),
  ];
  pools.set(area, pool);
  return pool;
}

const EXAM_SEEN = "verdict.exam.seen.v1";
const drillSeenKey = (area: InstructionalAreaId | "mix") => `verdict.drill.seen.v1.${area}`;

/* localStorage can be unavailable (private mode, server render, quota). Keep a copy in memory
   so the no-repeat cycle still works for the current visit. */
const memorySeen = new Map<string, string[]>();

function readSeen(key: string): Set<string> {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      /* fall back to memory */
    }
  }
  return new Set(memorySeen.get(key) ?? []);
}

function writeSeen(key: string, seen: Set<string>) {
  const ids = [...seen];
  memorySeen.set(key, ids);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* storage full or blocked; the memory copy still holds this visit */
  }
}

function clearSeen(key: string) {
  memorySeen.delete(key);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* nothing to clear */
  }
}

/** The same question with its choices in a fresh random order. */
function mix(q: ExamQ): ExamQ {
  const order = fisherYates([0, 1, 2, 3].slice(0, q.choices.length));
  return { ...q, choices: order.map((k) => q.choices[k]), answer: order.indexOf(q.answer) };
}

/** Split `count` across the blueprint's areas using largest-remainder rounding. */
function allocate(level: Level, count: number): number[] {
  const areas = Object.keys(BLUEPRINT) as InstructionalAreaId[];
  const weight = areas.map((a) => BLUEPRINT[a][level]);
  const sum = weight.reduce((s, w) => s + w, 0);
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
  return n;
}

/** The whole exam pool, counted once. */
function totalPool(): number {
  return written.length + VOCAB.length * 2;
}

/** Build `count` questions for `level`, skipping anything already served in this `key` cycle. */
function assemble(level: Level, count: number, key: string): ExamQ[] {
  let seen = readSeen(key);
  // Not enough fresh items left for this test: start a new cycle.
  if (totalPool() - seen.size < count) {
    seen = new Set();
    clearSeen(key);
  }

  const areas = Object.keys(BLUEPRINT) as InstructionalAreaId[];
  const alloc = allocate(level, count);
  const picked: ExamQ[] = [];
  const used = new Set<string>();

  areas.forEach((a, i) => {
    const fresh = fisherYates(poolFor(a).filter((q) => !seen.has(q.id)));
    for (const q of fresh.slice(0, alloc[i])) {
      picked.push(q);
      used.add(q.id);
    }
  });

  // Top up from anywhere: unseen first, then seen only as a last resort.
  if (picked.length < count) {
    const all = areas.flatMap((a) => poolFor(a));
    const fresh = fisherYates(all.filter((q) => !used.has(q.id) && !seen.has(q.id)));
    for (const q of fresh) {
      if (picked.length >= count) break;
      picked.push(q);
      used.add(q.id);
    }
    if (picked.length < count) {
      const rest = fisherYates(all.filter((q) => !used.has(q.id)));
      for (const q of rest) {
        if (picked.length >= count) break;
        picked.push(q);
        used.add(q.id);
      }
    }
  }

  const out = fisherYates(picked).slice(0, count);
  for (const q of out) seen.add(q.id);
  writeSeen(key, seen);
  return out.map(mix);
}

/** How many hand-written questions there are. */
export function bankSize(): number {
  return written.length;
}

/** How many questions are left before the next exam cycle restarts, and the pool size. */
export function examStatus(count: number): { fresh: number; pool: number } {
  const pool = totalPool();
  const seen = readSeen(EXAM_SEEN);
  const fresh = Math.max(0, pool - seen.size);
  // `assemble` restarts the cycle when the unseen pool can't cover the test.
  return { fresh: fresh < count ? pool : fresh, pool };
}

/** `count` questions spread by the blueprint for `level`, never repeating within a cycle. */
export function buildExam(level: Level, count: number): ExamQ[] {
  return assemble(level, count, EXAM_SEEN);
}

/** A short drill: `count` questions from one area, or blueprint-weighted across all of them. */
export function buildDrill(area: InstructionalAreaId | "mix", level: Level, count: number): ExamQ[] {
  if (area === "mix") return assemble(level, count, drillSeenKey("mix"));

  const key = drillSeenKey(area);
  const pool = poolFor(area);
  let seen = readSeen(key);
  if (pool.length - seen.size < count) {
    seen = new Set();
    clearSeen(key);
  }

  const fresh = fisherYates(pool.filter((q) => !seen.has(q.id))).slice(0, count);
  const used = new Set(fresh.map((q) => q.id));
  if (fresh.length < count) {
    const rest = fisherYates(pool.filter((q) => !used.has(q.id)));
    fresh.push(...rest.slice(0, count - fresh.length));
  }

  for (const q of fresh) seen.add(q.id);
  writeSeen(key, seen);
  return fresh.map(mix);
}

/** How many questions an area can supply for a drill (written plus both word directions). */
export function drillSize(area: InstructionalAreaId): number {
  return written.filter((q) => q.area === area).length + VOCAB.filter((t) => t.area === area).length * 2;
}

let byId: Map<string, ExamQ> | null = null;

/** Look a question up again by id (choices come back freshly shuffled). Covers the written bank and
    the word-bank questions (ids "t-<term>-<0|1>"); returns null for anything it can't find. */
export function questionById(id: string): ExamQ | null {
  if (id.startsWith("t-")) {
    const cut = id.lastIndexOf("-");
    const term = VOCAB.find((t) => t.term === id.slice(2, cut));
    const style = id.slice(cut + 1);
    return term && (style === "0" || style === "1") ? fromTerm(term, Number(style)) : null;
  }
  if (!byId) byId = new Map(written.map((q) => [q.id, q]));
  const q = byId.get(id);
  return q ? mix(q) : null;
}
