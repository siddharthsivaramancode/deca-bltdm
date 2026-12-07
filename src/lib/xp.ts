"use client";

import { useEffect, useState } from "react";

/* XP, levels and the daily streak. Shared by every room: call award() when someone finishes
   something; read useXP() anywhere. Stored under "verdict." keys so it syncs to the account.

   Stages mirror the real path: District hall → State convention → ICDC arena. The lobby's look
   grows with the stage. */

const XP_KEY = "verdict.xp.v1";
const STREAK_KEY = "verdict.streak.v1";

export type Stage = "district" | "state" | "icdc";
export const STAGE_AT: Record<Stage, number> = { district: 0, state: 1500, icdc: 4000 };
export const STAGE_NAME: Record<Stage, string> = { district: "District", state: "State", icdc: "ICDC" };
/** Levels inside the whole path: every 250 XP. */
export const XP_PER_LEVEL = 250;

/** Suggested amounts, so rooms stay consistent. */
export const XP = {
  examQuestion: 2, // per correct exam/drill question
  quickTest: 25,
  fullExam: 80,
  drill: 20,
  courtRound: 60, // plus bonus by score (see award call sites)
  buzzerWin: 30,
  docketTask: 15,
  docketAll: 50, // finishing all of today's docket
} as const;

interface XPState {
  total: number;
  log: { at: number; n: number; why: string }[];
}

const read = <T,>(k: string, d: T): T => {
  if (typeof window === "undefined") return d;
  try {
    return JSON.parse(localStorage.getItem(k) ?? "null") ?? d;
  } catch {
    return d;
  }
};

const subs = new Set<() => void>();
const ping = () => subs.forEach((f) => f());

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function stageOf(total: number): Stage {
  return total >= STAGE_AT.icdc ? "icdc" : total >= STAGE_AT.state ? "state" : "district";
}

/** Give XP. Also marks today as an active day for the streak. Returns the new total. */
export function award(n: number, why: string): number {
  const s = read<XPState>(XP_KEY, { total: 0, log: [] });
  const before = stageOf(s.total);
  s.total += Math.max(0, Math.round(n));
  s.log = [{ at: Date.now(), n: Math.round(n), why }, ...s.log].slice(0, 60);
  localStorage.setItem(XP_KEY, JSON.stringify(s));
  markActive();
  const after = stageOf(s.total);
  if (after !== before) window.dispatchEvent(new CustomEvent("verdict:stage-up", { detail: { stage: after } }));
  window.dispatchEvent(new CustomEvent("verdict:xp", { detail: { n: Math.round(n), why, total: s.total } }));
  ping();
  return s.total;
}

function markActive() {
  const days = read<string[]>(STREAK_KEY, []);
  const t = today();
  if (days[0] !== t) localStorage.setItem(STREAK_KEY, JSON.stringify([t, ...days].slice(0, 400)));
}

/** Consecutive active days ending today (or yesterday, so the flame doesn't die at midnight). */
export function streak(): number {
  const days = new Set(read<string[]>(STREAK_KEY, []));
  const d = new Date();
  if (!days.has(today(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(today(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function useXP() {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((x) => x + 1);
    subs.add(f);
    window.addEventListener("storage", f);
    return () => {
      subs.delete(f);
      window.removeEventListener("storage", f);
    };
  }, []);
  const s = read<XPState>(XP_KEY, { total: 0, log: [] });
  const stage = stageOf(s.total);
  const level = Math.floor(s.total / XP_PER_LEVEL) + 1;
  return { total: s.total, level, intoLevel: s.total % XP_PER_LEVEL, stage, streak: streak(), log: s.log };
}

/* ---------- Streak facts, for trophies ---------- */

/** The longest run of active days ever recorded on this device. */
export function longestStreak(): number {
  const days = read<string[]>(STREAK_KEY, []);
  const nums = [...new Set(days.map((s) => Math.floor(Date.parse(`${s}T12:00:00Z`) / 86_400_000)).filter((n) => Number.isFinite(n)))].sort((a, b) => a - b);
  let run = 0;
  let best = 0;
  nums.forEach((n, i) => {
    run = i > 0 && n === nums[i - 1] + 1 ? run + 1 : 1;
    if (run > best) best = run;
  });
  return best;
}

export const totalXP = () => read<XPState>(XP_KEY, { total: 0, log: [] }).total;

/* ---------- The Docket: three small daily tasks ---------- */

/** What a room reports with trackDocket(). */
export type DocketKind = "question" | "drill" | "test" | "court" | "buzz";

export interface DocketTask {
  id: string;
  kind: DocketKind;
  goal: number;
  text: string;
}

const DOCKET_KEY = "verdict.docket.v1";
const DOCKET_STATS_KEY = "verdict.docket.stats.v1";

interface DocketSave {
  date: string;
  progress: Record<string, number>;
  done: string[];
  all: boolean;
}
interface DocketStats {
  tasks: number;
  days: number;
}

/** The BMA areas the daily focus line rotates through. */
const FOCUS = ["Operations", "Emotional Intelligence", "Strategic Management", "Communications", "Financial Analysis", "Information Management", "Economics", "Knowledge Management", "Project Management", "Professional Development", "Business Law"];

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const rng = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};

/** Today's three tasks. Same on every device for the same date. */
export function docketFor(date = today()): { tasks: DocketTask[]; focus: string } {
  const r = rng(hash(date));
  const focus = FOCUS[Math.floor(r() * FOCUS.length)];
  const q = r() < 0.5 ? 20 : 15;
  const pool: DocketTask[] = [
    { id: "question", kind: "question", goal: q, text: `Answer ${q} exam questions` },
    { id: "drill", kind: "drill", goal: 1, text: "Finish one drill" },
    { id: "test", kind: "test", goal: 1, text: "Finish a quick test" },
    { id: "court", kind: "court", goal: 1, text: "Do a court round" },
    { id: "buzz", kind: "buzz", goal: 1, text: "Win a buzzer match" },
  ];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return { tasks: pool.slice(0, 3), focus };
}

const emptySave = (): DocketSave => ({ date: today(), progress: {}, done: [], all: false });
function readDocket(): DocketSave {
  const s = read<DocketSave>(DOCKET_KEY, emptySave());
  return s.date === today() ? s : emptySave();
}

export const docketStats = () => read<DocketStats>(DOCKET_STATS_KEY, { tasks: 0, days: 0 });

/** Call from a room when something counts toward the docket, e.g. trackDocket("court"),
    trackDocket("buzz"), trackDocket("question", 12). Awards XP when a task or all three finish. */
export function trackDocket(kind: DocketKind, n = 1) {
  if (typeof window === "undefined" || n <= 0) return;
  const s = readDocket();
  const { tasks } = docketFor(s.date);
  const stats = docketStats();
  let changed = false;
  const newly: DocketTask[] = [];
  for (const t of tasks) {
    if (t.kind !== kind || s.done.includes(t.id)) continue;
    s.progress[t.id] = Math.min(t.goal, (s.progress[t.id] ?? 0) + n);
    changed = true;
    if (s.progress[t.id] >= t.goal) {
      s.done.push(t.id);
      stats.tasks++;
      newly.push(t);
    }
  }
  if (!changed) return;
  const finished = s.done.length === tasks.length && !s.all;
  if (finished) {
    s.all = true;
    stats.days++;
  }
  localStorage.setItem(DOCKET_KEY, JSON.stringify(s));
  localStorage.setItem(DOCKET_STATS_KEY, JSON.stringify(stats));
  ping();
  window.dispatchEvent(new CustomEvent("verdict:docket", { detail: { done: s.done.length, all: s.all } }));
  // award after saving, so the xp event sees the docket already updated
  if (newly.length) award(XP.docketTask * newly.length, `Docket: ${newly[0].text.toLowerCase()}`);
  if (finished) award(XP.docketAll, "Docket: all three done");
}

export function useDocket() {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((x) => x + 1);
    subs.add(f);
    return () => void subs.delete(f);
  }, []);
  const s = readDocket();
  const { tasks, focus } = docketFor(s.date);
  return {
    focus,
    all: s.all,
    doneCount: s.done.length,
    tasks: tasks.map((t) => ({ ...t, have: s.progress[t.id] ?? 0, done: s.done.includes(t.id) })),
  };
}
