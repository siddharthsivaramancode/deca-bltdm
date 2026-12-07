"use client";

import { useEffect, useState } from "react";
import { loadTests, type TestRun } from "./progress";
import { BLUEPRINT, RUBRIC } from "./data/event";
import type { InstructionalAreaId } from "./types";
import { docketStats, longestStreak, totalXP, STAGE_AT, XP_PER_LEVEL } from "./xp";

/* Everything the Trophy Room shows is worked out here from what the other rooms saved on this device.
   Nothing is stored twice: trophies are recomputed from the raw history each time. */

export interface CourtRun {
  at: number;
  total: number;
  scores: Record<string, number>;
  caseId?: string;
}
interface TournamentRun {
  at: number;
  prelim?: number;
  final: number;
  place: number;
  exam: number;
}
interface FinalsRun {
  at: number;
  rp: number;
  place: number;
  exam: number;
  standout?: number;
}
type DrillBests = Record<string, { right: number; total: number; at: number }>;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export interface Achievement {
  id: string;
  name: string;
  how: string;
  earned: boolean;
  at?: number; // when, if known
  progress?: string; // e.g. "3 of 5"
}

export interface Weak {
  label: string;
  pct: number; // 0..100
  note: string;
  links: { label: string; href: string }[];
}

export interface TrophyData {
  achievements: Achievement[];
  earnedCount: number;
  /** XP, streak, stage and docket trophies. Kept apart from `achievements` so the 3D case layout is unchanged. */
  milestones: Achievement[];
  milestonesEarned: number;
  exams: { at: number; pct: number }[]; // oldest first
  plays: { at: number; total: number }[]; // role-play totals out of 100, oldest first
  projected: { exam: number; rp: number; total: number } | null;
  weakAreas: Weak[];
  weakRows: Weak[];
  hasAnything: boolean;
}

const dayKey = (t: number) => {
  const d = new Date(t);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
};

/** The first time (oldest) something in `xs` met the test. */
const firstAt = <T extends { at: number }>(xs: T[], ok: (x: T) => boolean) => {
  const hit = xs.filter(ok).sort((a, b) => a.at - b.at)[0];
  return hit?.at;
};

export function computeTrophies(): TrophyData {
  const tests = list<TestRun>(loadTests()).filter((t) => num(t.total) > 0);
  const court = list<CourtRun>(read("verdict.court.v1", [])).filter((r) => r && r.scores);
  const tourney = list<TournamentRun>(read("verdict.tournament.v1", []));
  const finals = list<FinalsRun>(read("verdict.finals.v1", []));
  const drill = read<DrillBests>("verdict.drill.v1", {});
  const buzz = num(read<number>("verdict.buzz.best", 0));

  const pct = (t: TestRun) => Math.round((t.right / t.total) * 100);
  const examAt = (min: number) => firstAt(tests, (t) => pct(t) >= min);
  const bestExam = tests.length ? Math.max(...tests.map(pct)) : 0;
  const bestRp = court.length ? Math.max(...court.map((r) => num(r.total))) : 0;
  const PI_IDS = RUBRIC.filter((r) => r.group === "pi").map((r) => r.id);
  const allFive = (r: CourtRun) => PI_IDS.every((id) => num(r.scores[id]) > 0);
  const perfect = Object.values(drill).filter((d) => d && d.total > 0 && d.right === d.total);
  const fifth = [...court].sort((a, b) => a.at - b.at)[4]?.at;

  // practice days, for the streak
  const stamps = [...tests.map((t) => t.at), ...court.map((r) => r.at), ...tourney.map((r) => r.at), ...finals.map((r) => r.at), ...Object.values(drill).map((d) => d?.at ?? 0)].filter((t) => num(t) > 0);
  const days = [...new Set(stamps.map(dayKey))].sort((a, b) => a - b);
  let run = 0;
  let longest = 0;
  let streakAt: number | undefined;
  days.forEach((d, i) => {
    run = i > 0 && d === days[i - 1] + 1 ? run + 1 : 1;
    if (run > longest) longest = run;
    if (run === 7 && streakAt === undefined) streakAt = d * 86_400_000 + 12 * 3_600_000;
  });

  const A = (id: string, name: string, how: string, at: number | undefined, extra?: Partial<Achievement>): Achievement => ({ id, name, how, earned: at !== undefined, at, ...extra });
  const achievements: Achievement[] = [
    A("first-exam", "First exam", "Finish any test in the Test Hall.", tests.length ? firstAt(tests, () => true) : undefined),
    A("full-exam", "Full exam", "Finish a full-length exam, not just a quick test.", firstAt(tests, (t) => t.mode === "full")),
    A("exam-70", "Seventy club", "Score 70 or better on an exam.", examAt(70), { progress: bestExam ? `best ${bestExam}` : undefined }),
    A("exam-80", "Eighty club", "Score 80 or better on an exam.", examAt(80), { progress: bestExam ? `best ${bestExam}` : undefined }),
    A("exam-90", "Ninety club", "Score 90 or better on an exam.", examAt(90), { progress: bestExam ? `best ${bestExam}` : undefined }),
    A("court-5", "Regular in court", "Finish and save 5 Courtroom runs.", fifth, { progress: `${Math.min(court.length, 5)} of 5` }),
    A("rp-80", "Judge's favourite", "Score 80 or more out of 100 on a role-play.", firstAt(court, (r) => num(r.total) >= 80), { progress: bestRp ? `best ${bestRp}` : undefined }),
    A("all-five", "All five indicators", "Cover every performance indicator in one Courtroom run.", firstAt(court, allFive)),
    A("buzz-10", "Quick on the buzzer", "Reach a Buzzer Room score of 10 or more.", buzz >= 10 ? (stamps.length ? Math.min(...stamps) : Date.now()) : undefined, { progress: buzz ? `best ${buzz}` : undefined }),
    A("drill-perfect", "Perfect drill", "Get every question right in a Drill Hall set.", perfect.length ? Math.min(...perfect.map((d) => num(d.at) || Date.now())) : undefined),
    A("tournament", "Tournament Day finalist", "Get through the prelim into the final on Tournament Day.", tourney.length ? firstAt(tourney, () => true) : undefined),
    A("finals-stage", "On the finals stage", "Play the ICDC Finals Simulator once.", finals.length ? firstAt(finals, () => true) : undefined),
    A("finals-top10", "Top 10 at ICDC", "Finish in the top 10 of the ICDC finals.", firstAt(finals, (f) => f.place >= 1 && f.place <= 10)),
    A("streak-7", "Seven-day streak", "Practise on 7 days in a row.", streakAt, { progress: `longest ${longest} day${longest === 1 ? "" : "s"}` }),
  ];

  /* the score wall */
  const exams = tests.map((t) => ({ at: t.at, pct: pct(t) })).sort((a, b) => a.at - b.at);
  const plays = court.map((r) => ({ at: r.at, total: num(r.total) })).sort((a, b) => a.at - b.at);
  const lastExam = exams[exams.length - 1];
  const lastPlay = plays[plays.length - 1];
  const projected = lastExam && lastPlay ? { exam: lastExam.pct, rp: lastPlay.total, total: lastExam.pct + 2 * lastPlay.total } : null;

  /* the coach desk: weakest exam areas, from the last ten tests */
  const byArea = new Map<InstructionalAreaId, { right: number; total: number }>();
  for (const t of tests.slice(0, 10)) {
    for (const [a, v] of Object.entries(t.byArea ?? {}) as [InstructionalAreaId, { right: number; total: number }][]) {
      if (!v || !v.total) continue;
      const cur = byArea.get(a) ?? { right: 0, total: 0 };
      cur.right += v.right;
      cur.total += v.total;
      byArea.set(a, cur);
    }
  }
  const weakAreas: Weak[] = [...byArea.entries()]
    .map(([a, v]) => ({ a, p: Math.round((v.right / v.total) * 100), n: v.total }))
    .sort((x, y) => x.p - y.p || y.n - x.n)
    .slice(0, 3)
    .map(({ a, p, n }) => ({
      label: BLUEPRINT[a]?.name ?? a,
      pct: p,
      note: `${p}% right over ${n} question${n === 1 ? "" : "s"}`,
      links: [
        { label: "Drill it", href: "/drill" },
        { label: "Flip cards", href: "/learn" },
        { label: "Take a test", href: "/test" },
      ],
    }));

  /* ...and the weakest rubric lines, indicators folded into one row */
  const rows: { label: string; got: number; max: number; links: Weak["links"] }[] = [];
  const piMax = PI_IDS.length ? RUBRIC.find((r) => r.id === PI_IDS[0])!.max : 10;
  rows.push({ label: "Performance indicators", got: 0, max: 0, links: [{ label: "Study the indicators", href: "/learn" }, { label: "Read a case", href: "/case" }] });
  for (const r of RUBRIC.filter((x) => x.group !== "pi")) {
    rows.push({ label: r.label, got: 0, max: 0, links: [{ label: "Run the Courtroom", href: "/court" }, { label: "Prep a case", href: "/case" }] });
  }
  for (const r of court.slice(0, 10)) {
    for (const item of RUBRIC) {
      if (!(item.id in r.scores)) continue;
      const row = rows.find((x) => x.label === (item.group === "pi" ? "Performance indicators" : item.label))!;
      row.got += num(r.scores[item.id]);
      row.max += item.group === "pi" ? piMax : item.max;
    }
  }
  const weakRows: Weak[] = rows
    .filter((r) => r.max > 0)
    .map((r) => ({ label: r.label, pct: Math.round((r.got / r.max) * 100), note: `${Math.round((r.got / r.max) * 100)}% of the points on average`, links: r.links }))
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3);

  const xp = totalXP();
  const flame = longestStreak();
  const ds = docketStats();
  const M = (id: string, name: string, how: string, earned: boolean, progress?: string): Achievement => ({ id, name, how, earned, progress });
  const milestones: Achievement[] = [
    M("xp-level-5", "Level 5", `Reach ${4 * XP_PER_LEVEL} XP.`, xp >= 4 * XP_PER_LEVEL, `${Math.min(xp, 4 * XP_PER_LEVEL)} of ${4 * XP_PER_LEVEL} XP`),
    M("stage-state", "Welcome to State", `Reach ${STAGE_AT.state} XP and move up to the State stage.`, xp >= STAGE_AT.state, `${Math.min(xp, STAGE_AT.state)} of ${STAGE_AT.state} XP`),
    M("stage-icdc", "Off to ICDC", `Reach ${STAGE_AT.icdc} XP and move up to the ICDC stage.`, xp >= STAGE_AT.icdc, `${Math.min(xp, STAGE_AT.icdc)} of ${STAGE_AT.icdc} XP`),
    M("xp-8000", "Eight thousand", "Earn 8000 XP in total.", xp >= 8000, `${Math.min(xp, 8000)} of 8000 XP`),
    M("flame-3", "Warming up", "Keep the flame going for 3 days in a row.", flame >= 3, `longest ${flame}`),
    M("flame-7", "Week on fire", "Keep the flame going for 7 days in a row.", flame >= 7, `longest ${flame}`),
    M("flame-30", "Month of flame", "Keep the flame going for 30 days in a row.", flame >= 30, `longest ${flame}`),
    M("docket-1", "First task ticked", "Finish a task on the daily Docket.", ds.tasks >= 1, `${Math.min(ds.tasks, 1)} of 1`),
    M("docket-all", "Clean docket", "Finish all three Docket tasks in one day.", ds.days >= 1, `${Math.min(ds.days, 1)} of 1`),
    M("docket-5", "Docket regular", "Clear the whole Docket on 5 different days.", ds.days >= 5, `${Math.min(ds.days, 5)} of 5`),
  ];

  return {
    achievements,
    milestones,
    milestonesEarned: milestones.filter((m) => m.earned).length,
    earnedCount: achievements.filter((a) => a.earned).length,
    exams,
    plays,
    projected,
    weakAreas,
    weakRows,
    hasAnything: stamps.length > 0 || buzz > 0,
  };
}

/** Trophies for this device, read once the page is on the client. */
export function useTrophies(): TrophyData | null {
  const [data, setData] = useState<TrophyData | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved results once
    setData(computeTrophies());
  }, []);
  return data;
}
