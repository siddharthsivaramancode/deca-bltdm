import type { InstructionalAreaId, RubricItem } from "../types";

// 2026-27 BMA exam blueprint (district / association / ICDC item counts).
// Source: DECA HS Exam Blueprint PDF. Counts read from a multi-column PDF —
// verify visually before relying on minor areas.
export const BLUEPRINT: Record<InstructionalAreaId, { name: string; district: number; association: number; icdc: number }> = {
  OP: { name: "Operations", district: 21, association: 24, icdc: 26 },
  EI: { name: "Emotional Intelligence", district: 9, association: 8, icdc: 6 },
  SM: { name: "Strategic Management", district: 8, association: 9, icdc: 10 },
  CO: { name: "Communications", district: 7, association: 6, icdc: 6 },
  FI: { name: "Financial Analysis", district: 7, association: 6, icdc: 5 },
  NF: { name: "Information Management", district: 7, association: 6, icdc: 6 },
  EC: { name: "Economics", district: 6, association: 6, icdc: 6 },
  KM: { name: "Knowledge Management", district: 6, association: 6, icdc: 6 },
  PJ: { name: "Project Management", district: 6, association: 6, icdc: 6 },
  PD: { name: "Professional Development", district: 6, association: 6, icdc: 6 },
  BL: { name: "Business Law", district: 5, association: 5, icdc: 5 },
  OT: { name: "Other", district: 12, association: 12, icdc: 12 },
};

export const EVENT = {
  examQuestions: 100,
  prepMinutes: 30,
  presentMinutes: 15,
  // Guidelines: presentation counts 2x the averaged exam. The 2026 sample
  // says "one-third" — unresolved; we default to the guidelines.
  presentationWeight: 2,
};

// Official 2026 BLTDM judge evaluation form (100 pts).
export const RUBRIC: RubricItem[] = [
  { id: "pi1", group: "pi", label: "Performance indicator 1", max: 10 },
  { id: "pi2", group: "pi", label: "Performance indicator 2", max: 10 },
  { id: "pi3", group: "pi", label: "Performance indicator 3", max: 10 },
  { id: "pi4", group: "pi", label: "Performance indicator 4", max: 10 },
  { id: "pi5", group: "pi", label: "Performance indicator 5", max: 10 },
  { id: "unique", group: "solution", label: "Solution is unique", max: 8 },
  { id: "practical", group: "solution", label: "Solution is practical", max: 8 },
  { id: "effective", group: "solution", label: "Solution is effective", max: 8 },
  { id: "critical", group: "competency", label: "Critical thinking", max: 6 },
  { id: "communication", group: "competency", label: "Communication", max: 6 },
  { id: "decision", group: "competency", label: "Decision making", max: 6 },
  { id: "overall", group: "overall", label: "Overall impression", max: 8 },
];

/* The 2026 judge's form rates every line on four levels, each a band of points. */
export const BAND_NAMES = ["Novice", "Developing", "Proficient", "Exemplary"] as const;
const BANDS: Record<number, [number, number][]> = {
  10: [[0, 3], [4, 6], [7, 9], [10, 10]],
  8: [[0, 2], [3, 5], [6, 7], [8, 8]],
  6: [[0, 1], [2, 3], [4, 5], [6, 6]],
};
export const bandsFor = (max: number) => BANDS[max] ?? BANDS[10];
/** Which level (0–3) a score falls in. */
export const levelOf = (v: number, max: number) => bandsFor(max).findIndex(([, hi]) => v <= hi);
/** A typical score for a level: the middle of its band. */
export const bandMid = (k: number, max: number) => {
  const [lo, hi] = bandsFor(max)[k];
  return Math.round((lo + hi) / 2);
};
/** "7–9" style label for a level's band. */
export const bandLabel = (k: number, max: number) => {
  const [lo, hi] = bandsFor(max)[k];
  return lo === hi ? `${hi}` : `${lo}–${hi}`;
};
