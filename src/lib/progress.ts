"use client";

import type { InstructionalAreaId } from "./types";

/* What you've done, kept on this device so rooms can use each other's results.
   The Test Hall writes exam scores; the Courtroom reads the latest one to project your event total. */

export interface TestRun {
  at: number;
  mode: "full" | "quick";
  level: "district" | "association" | "icdc";
  right: number;
  total: number;
  byArea: Partial<Record<InstructionalAreaId, { right: number; total: number }>>;
}

const TESTS = "verdict.tests.v1";

export function loadTests(): TestRun[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(TESTS) ?? "[]") as TestRun[];
  } catch {
    return [];
  }
}

export function saveTest(run: TestRun) {
  localStorage.setItem(TESTS, JSON.stringify([run, ...loadTests()].slice(0, 30)));
}

/** Latest exam score scaled to 100, the way DECA reports it. */
export function latestExamScore(): number | null {
  const t = loadTests()[0];
  return t ? Math.round((t.right / t.total) * 100) : null;
}
