import type { InstructionalAreaId } from "../types";

// The question bank: original scenario questions across every BMA instructional area.
// Each one has a single best answer and a short reason. Choices are shuffled when a test is built,
// so the order written here doesn't matter.

export interface BankQ {
  id: string;
  area: InstructionalAreaId;
  stem: string;
  choices: [string, string, string, string];
  answer: number;
  why: string;
  /** the 2026-27 performance indicator this question tests, e.g. "OP:163" */
  pi?: string;
}

const counts: Partial<Record<InstructionalAreaId, number>> = {};

export function Q(area: InstructionalAreaId, stem: string, choices: [string, string, string, string], answer: number, why: string, pi?: string): BankQ {
  counts[area] = (counts[area] ?? 0) + 1;
  return { id: `b-${area.toLowerCase()}-${counts[area]}`, area, stem, choices, answer, why, pi };
}
