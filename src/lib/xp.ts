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
