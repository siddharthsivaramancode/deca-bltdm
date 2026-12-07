"use client";

import { useSyncExternalStore } from "react";

/* Missed questions with spaced repetition (Leitner boxes). Everything lives in localStorage under
   one key so it syncs with the rest of the "verdict.*" state.

   A wrong answer puts the question in box 1, due tomorrow. A right answer on a due card moves it
   up: box 1 comes back in 3 days, box 2 in 7, box 3 in 14, and after box 4 it's mastered. A wrong
   answer at any box (even a mastered one) drops it back to box 1. A right answer on a card that
   isn't due yet changes nothing, and a question you've never missed isn't tracked at all. Due
   dates are local midnights, so "due today" means "due by now". */

export const MISSES_KEY = "verdict.misses.v1";

const DAY = 86_400_000;
/** Days until a card comes back after landing in box 1, 2, 3, 4. Box 4 answered right = mastered. */
const GAPS = [1, 3, 7, 14];

export interface Card {
  /** 1–4: which box the card sits in */
  box: number;
  /** when it's next due (ms); 0 once mastered */
  dueAt: number;
  mastered: boolean;
  /** how many times you've missed it */
  missed: number;
  last: number;
}
type Store = Record<string, Card>;

export interface MissCounts {
  /** due right now */
  due: number;
  /** in the deck but not due yet */
  waiting: number;
  mastered: number;
}
export interface Outcome {
  box: number;
  dueAt: number;
  mastered: boolean;
}

const ZERO: MissCounts = { due: 0, waiting: 0, mastered: 0 };
const listeners = new Set<() => void>();

function midnight(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
/** The local midnight `days` days after `from`'s day (DST-safe). */
function dayAfter(from: number, days: number): number {
  const d = new Date(from);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

function read(): Store {
  if (typeof window === "undefined") return {};
  try {
    const v = JSON.parse(window.localStorage.getItem(MISSES_KEY) ?? "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Store) : {};
  } catch {
    return {};
  }
}
function write(s: Store) {
  try {
    window.localStorage.setItem(MISSES_KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((l) => l());
}

/** Log one answer. Returns where the card ended up, or null if it isn't in the deck. */
export function recordAnswer(id: string, correct: boolean, now = Date.now()): Outcome | null {
  if (typeof window === "undefined" || !id) return null;
  const s = read();
  const c = s[id];
  if (!correct) {
    s[id] = { box: 1, dueAt: dayAfter(now, GAPS[0]), mastered: false, missed: (c?.missed ?? 0) + 1, last: now };
  } else if (c && !c.mastered && c.dueAt <= now) {
    if (c.box >= 4) s[id] = { ...c, mastered: true, dueAt: 0, last: now };
    else s[id] = { ...c, box: c.box + 1, dueAt: dayAfter(now, GAPS[c.box]), last: now };
  } else {
    return c ? { box: c.box, dueAt: c.dueAt, mastered: c.mastered } : null;
  }
  write(s);
  const n = s[id];
  return { box: n.box, dueAt: n.dueAt, mastered: n.mastered };
}

/** Ids due now, longest-waiting first. */
export function dueNow(now = Date.now()): string[] {
  const s = read();
  return Object.keys(s)
    .filter((id) => !s[id].mastered && s[id].dueAt <= now)
    .sort((a, b) => s[a].dueAt - s[b].dueAt);
}

export function counts(now = Date.now()): MissCounts {
  const out = { ...ZERO };
  for (const c of Object.values(read())) {
    if (c.mastered) out.mastered++;
    else if (c.dueAt <= now) out.due++;
    else out.waiting++;
  }
  return out;
}

/** "tomorrow", "Thursday" (within the week), or "Dec 21". */
export function dueLabel(dueAt: number, now = Date.now()): string {
  const days = Math.round((midnight(dueAt) - midnight(now)) / DAY);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  const d = new Date(dueAt);
  if (days < 7) return d.toLocaleDateString(undefined, { weekday: "long" });
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/* ---- React hook: live counts, updating on any change here or in another tab ---- */
let cacheRaw: string | null = null;
let cacheDay = 0;
let cacheVal: MissCounts = ZERO;

function snapshot(): MissCounts {
  const raw = typeof window === "undefined" ? "" : (window.localStorage.getItem(MISSES_KEY) ?? "");
  const day = midnight(Date.now());
  if (raw !== cacheRaw || day !== cacheDay) {
    cacheRaw = raw;
    cacheDay = day;
    const next = counts();
    if (next.due !== cacheVal.due || next.waiting !== cacheVal.waiting || next.mastered !== cacheVal.mastered) cacheVal = next;
  }
  return cacheVal;
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === MISSES_KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useMissCounts(): MissCounts {
  return useSyncExternalStore(subscribe, snapshot, () => ZERO);
}
