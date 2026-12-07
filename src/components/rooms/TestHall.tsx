"use client";

import { examLevel, useLevel } from "@/lib/level";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { buildExam, examStatus, type ExamQ } from "@/lib/data/exam";
import { AREAS } from "@/lib/data/vocab";
import { recordAnswer, useMissCounts } from "@/lib/misses";
import { useProfile } from "@/lib/profile";
import { loadTests, saveTest, type TestRun } from "@/lib/progress";
import { award, trackDocket, XP } from "@/lib/xp";
import type { InstructionalAreaId } from "@/lib/types";
import Link from "next/link";
import { BTN, CARD } from "./RoomShell";
import { WalkShell } from "./WalkShell";

type Level = TestRun["level"];
const MODES = {
  full: { name: "Full exam", count: 100, minutes: 90, blurb: "100 questions on a 90-minute clock, spread across the exam areas like the real thing." },
  quick: { name: "Quick test", count: 25, minutes: 22, blurb: "25 questions in 22 minutes. Same mix, a quarter of the length." },
} as const;
const LEVELS: { id: Level; name: string }[] = [
  { id: "district", name: "District" },
  { id: "association", name: "State" },
  { id: "icdc", name: "ICDC" },
];
const LETTERS = ["A", "B", "C", "D"];

const fmt = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export function TestHall() {
  const { profile } = useProfile();
  const miss = useMissCounts();
  const [level, setLevel] = useState<Level>("district");
  const [trainingFor] = useLevel();
  const [mode, setMode] = useState<keyof typeof MODES>("quick");
  const [phase, setPhase] = useState<"intro" | "test" | "done">("intro");
  const [qs, setQs] = useState<ExamQ[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [at, setAt] = useState(0);
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(0);
  const [grid, setGrid] = useState(false);
  const [history, setHistory] = useState<TestRun[]>([]);
  const [confirm, setConfirm] = useState(false);
  const [fresh, setFresh] = useState<{ fresh: number; pool: number } | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved results and your level once
    setHistory(loadTests());
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- default to the level you're training for
    setLevel(examLevel(trainingFor));
  }, [trainingFor]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the no-repeat counter after mount
    setFresh(examStatus(MODES[mode].count));
  }, [mode, phase]);

  const start = () => {
    const m = MODES[mode];
    const built = buildExam(level, m.count);
    setQs(built);
    setAnswers(built.map(() => null));
    setFlags(new Set());
    setAt(0);
    setDeadline(Date.now() + m.minutes * 60_000);
    setNow(Date.now());
    setConfirm(false);
    setPhase("test");
    window.scrollTo({ top: 0 });
  };

  const finish = useCallback(() => {
    const byArea: TestRun["byArea"] = {};
    let right = 0;
    qs.forEach((q, i) => {
      const ok = answers[i] === q.answer;
      recordAnswer(q.id, ok); // a blank counts as a miss
      if (ok) right++;
      const b = (byArea[q.area] ??= { right: 0, total: 0 });
      b.total++;
      if (ok) b.right++;
    });
    const run: TestRun = { at: Date.now(), mode, level, right, total: qs.length, byArea };
    saveTest(run);
    const answered = answers.filter((a) => a !== null).length;
    award(right * XP.examQuestion + (mode === "full" ? XP.fullExam : XP.quickTest), mode === "full" ? "Finished a full exam" : "Finished a quick test");
    trackDocket("question", answered);
    trackDocket("test");
    setHistory(loadTests());
    setPhase("done");
    window.scrollTo({ top: 0 });
  }, [qs, answers, mode, level]);

  // the clock: hand in automatically when time runs out
  useEffect(() => {
    if (phase !== "test") return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase === "test" && now >= deadline) finish();
  }, [phase, now, deadline, finish]);

  // keyboard: A–D or 1–4 to answer, arrows to move
  useEffect(() => {
    if (phase !== "test") return;
    const onKey = (e: KeyboardEvent) => {
      const k = ["a", "b", "c", "d"].indexOf(e.key.toLowerCase());
      const n = ["1", "2", "3", "4"].indexOf(e.key);
      const pick = k >= 0 ? k : n;
      if (pick >= 0) setAnswers((a) => a.map((v, i) => (i === at ? pick : v)));
      if (e.key === "ArrowRight") setAt((x) => Math.min(qs.length - 1, x + 1));
      if (e.key === "ArrowLeft") setAt((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, at, qs.length]);

  const q = qs[at];
  const answered = answers.filter((a) => a !== null).length;
  const left = deadline - now;
  const last = history[0];

  const areaRows = useMemo(() => {
    if (!last) return [];
    return (Object.entries(last.byArea) as [InstructionalAreaId, { right: number; total: number }][])
      .map(([a, v]) => ({ a, ...v, pct: v.right / v.total }))
      .sort((x, y) => x.pct - y.pct);
  }, [last]);

  const says =
    phase === "intro" ? (
      <p className="text-[16px] font-[700] leading-snug">
        Welcome to the Test Hall. Take a seat: the green desk is the quick test, the yellow one is the full exam.
      </p>
    ) : (
      <p className="text-[16px] font-[700] leading-snug">Eyes on your own paper. Good luck.</p>
    );

  return (
    <>
      <WalkShell
        room="test"
        variant="test"
        says={says}
        onArrive={(id) => setMode(id === "full" ? "full" : "quick")}
        hint={
          <div>
            <div className="text-[15px] font-[800]">Walk to a desk to sit an exam.</div>
            <div className="mt-0.5 text-[13px] leading-snug text-ink/65">
              Questions cover the whole BMA exam, weighted like DECA&apos;s blueprint.
              {fresh && ` ${fresh.fresh} of ${fresh.pool} questions still fresh this cycle.`}
              {history[0] && ` Last score: ${Math.round((history[0].right / history[0].total) * 100)}.`}
            </div>
          </div>
        }
      >
        {(at, leave) => (
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[13px] font-bold text-ink/55">You sat down at the {at === "full" ? "full-exam" : "quick-test"} desk</div>
                <div className="mt-0.5 text-[22px] font-[820] leading-tight">{MODES[mode].name}</div>
              </div>
              <button onClick={leave} className="shrink-0 text-[13px] font-[800] text-ink/60 underline underline-offset-4">
                Stand up
              </button>
            </div>
            <p className="mt-1.5 text-[14.5px] leading-snug text-ink/70">{MODES[mode].blurb}</p>
            <div className="mt-3 text-[13px] font-bold text-ink/55">Weighted for</div>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLevel(l.id)}
                  className={`rounded-full border-[2.5px] border-ink px-3.5 py-1.5 text-[13.5px] font-[750] ${level === l.id ? "bg-ink text-cream" : "bg-white shadow-[0_3px_0_var(--ink)]"}`}
                >
                  {l.name}
                </button>
              ))}
            </div>
            <button onClick={start} className={`${BTN} mt-4 w-full bg-coral text-cream sm:w-auto`}>
              Press in to start
            </button>
            {history.length > 0 && (
              <ul className="mt-4 divide-y-2 divide-dashed divide-ink/15 text-[13.5px]">
                {history.slice(0, 3).map((h) => (
                  <li key={h.at} className="flex justify-between py-1.5">
                    <span className="text-ink/70">
                      {h.mode === "full" ? "Full exam" : "Quick test"}, {LEVELS.find((l) => l.id === h.level)?.name} · {new Date(h.at).toLocaleDateString()}
                    </span>
                    <b className="tabular-nums">{Math.round((h.right / h.total) * 100)}</b>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </WalkShell>

      {/* the exam paper: full screen while you work */}
      {phase !== "intro" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#9fd6e8] text-ink">
          <div aria-hidden className="paper-grain pointer-events-none fixed inset-0" />
          <div className="relative mx-auto max-w-3xl px-4 pb-16 pt-4 md:px-6 md:pt-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="rounded-full border-[2.5px] border-ink bg-cream px-3 py-1 text-[14px] font-[800]">
                {MODES[mode].name} · {LEVELS.find((l) => l.id === level)?.name}
              </span>
              {phase === "test" ? (
                <span className={`rounded-full border-[2.5px] border-ink px-3 py-1 text-[15px] font-[820] tabular-nums ${left < 60_000 ? "bg-coral text-cream" : "bg-cream"}`}>{fmt(left)}</span>
              ) : (
                <Link href="/world" className="rounded-full border-[2.5px] border-ink bg-cream px-3 py-1 text-[14px] font-[750]">
                  Lobby
                </Link>
              )}
            </div>
      {phase === "test" && q && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 text-[14px] font-[750]">
            <span>
              Question {at + 1} <span className="text-ink/50">of {qs.length}</span>
            </span>
            <span className="text-ink/60">{answered} answered</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full border-2 border-ink bg-white">
            <div className="h-full bg-ink transition-[width]" style={{ width: `${(answered / qs.length) * 100}%` }} />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={at} initial={{ x: 24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -24, opacity: 0 }} transition={{ duration: 0.16 }} className={`${CARD} p-5 md:p-7`}>
              <span className="rounded-full border-2 border-ink px-2.5 py-0.5 text-[12px] font-bold" style={{ background: AREAS[q.area].color }}>
                {AREAS[q.area].name}
              </span>
              <p className="mt-3 text-[clamp(1.05rem,3.6vw,1.25rem)] font-[720] leading-snug">{q.stem}</p>
              <div className="mt-4 grid gap-2.5">
                {q.choices.map((c, k) => (
                  <button
                    key={k}
                    onClick={() => setAnswers((a) => a.map((v, i) => (i === at ? k : v)))}
                    className={`flex items-start gap-3 rounded-2xl border-[2.5px] border-ink px-4 py-3 text-left text-[15px] font-[620] leading-snug transition-transform active:translate-y-0.5 ${
                      answers[at] === k ? "bg-lilac shadow-[0_3px_0_var(--ink)]" : "bg-white"
                    }`}
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream text-[12px] font-[800]">{LETTERS[k]}</span>
                    {c}
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setAt(Math.max(0, at - 1))} disabled={at === 0} className={`${BTN} bg-white`}>
              Back
            </button>
            <button
              onClick={() =>
                setFlags((f) => {
                  const n = new Set(f);
                  if (n.has(at)) n.delete(at);
                  else n.add(at);
                  return n;
                })
              }
              className={`${BTN} ${flags.has(at) ? "bg-butter" : "bg-white"}`}
            >
              {flags.has(at) ? "Flagged" : "Flag for later"}
            </button>
            <button onClick={() => setGrid(!grid)} className="px-2 text-[14px] font-bold underline underline-offset-4">
              {grid ? "Hide" : "All questions"}
            </button>
            <span className="flex-1" />
            {at < qs.length - 1 ? (
              <button onClick={() => setAt(at + 1)} className={`${BTN} bg-coral text-cream`}>
                Next
              </button>
            ) : (
              <button onClick={() => (answered < qs.length && !confirm ? setConfirm(true) : finish())} className={`${BTN} bg-coral text-cream`}>
                {confirm ? `Hand in with ${qs.length - answered} blank` : "Hand in"}
              </button>
            )}
          </div>

          {grid && (
            <div className={`${CARD} p-4`}>
              <div className="grid grid-cols-10 gap-1.5">
                {qs.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setAt(i)}
                    aria-label={`Question ${i + 1}`}
                    className={`aspect-square rounded-md border-2 border-ink text-[11px] font-[800] tabular-nums ${i === at ? "outline outline-2 outline-offset-1 outline-ink" : ""}`}
                    style={{ background: flags.has(i) ? "#f7d774" : answers[i] !== null ? "#c4bdf2" : "#fff" }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-[12.5px] font-semibold text-ink/60">
                <span>Purple answered · yellow flagged</span>
                <button onClick={() => (answered < qs.length && !confirm ? setConfirm(true) : finish())} className="font-[800] text-ink underline underline-offset-4">
                  {confirm ? `Hand in with ${qs.length - answered} blank` : "Hand in now"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {phase === "done" && last && (
        <div className="space-y-5">
          <div className={`${CARD} p-6 md:p-8`}>
            <div className="text-[13px] font-bold text-ink/50">
              {last.mode === "full" ? "Full exam" : "Quick test"}, weighted for {LEVELS.find((l) => l.id === last.level)?.name}
            </div>
            <div className="mt-1 flex items-end gap-3">
              <motion.span initial={{ scale: 0.6, rotate: -6 }} animate={{ scale: 1, rotate: -2 }} transition={{ type: "spring", stiffness: 300, damping: 12 }} className="inline-block text-[72px] font-[820] leading-none tabular-nums">
                {Math.round((last.right / last.total) * 100)}
              </motion.span>
              <span className="mb-2 text-[16px] font-[750] text-ink/60">out of 100</span>
            </div>
            <p className="mt-2 text-[15px] text-ink/75">
              {last.right} of {last.total} right. The Courtroom uses this score to project your total for the event.
            </p>
            {miss.due > 0 && (
              <Link href="/drill" className="mt-4 inline-block rounded-full border-2 border-ink bg-blush px-3 py-1 text-[13.5px] font-[800] shadow-[0_3px_0_var(--ink)]">
                {miss.due} {miss.due === 1 ? "miss" : "misses"} due today
              </Link>
            )}
            <div className="mt-6 space-y-2.5">
              {areaRows.map((r) => (
                <div key={r.a}>
                  <div className="flex justify-between text-[13.5px] font-[700]">
                    <span>{AREAS[r.a].name}</span>
                    <span className="tabular-nums text-ink/60">
                      {r.right}/{r.total}
                    </span>
                  </div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-ink bg-white">
                    <motion.div className="h-full" style={{ background: AREAS[r.a].color }} initial={{ width: 0 }} animate={{ width: `${r.pct * 100}%` }} transition={{ duration: 0.6 }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={start} className={`${BTN} bg-coral text-cream`}>
                Take another
              </button>
              <button onClick={() => setPhase("intro")} className={`${BTN} bg-white`}>
                Back to the hall
              </button>
            </div>
          </div>
          {qs.some((q, i) => answers[i] !== q.answer) && (
            <div className={`${CARD} p-5`}>
              <div className="text-[13px] font-bold text-ink/50">Review what you missed</div>
              <p className="mt-0.5 text-[13px] text-ink/60">These are saved to your misses and come back tomorrow in the Drill Hall.</p>
              <ul className="mt-2 divide-y-2 divide-dashed divide-ink/15">
                {qs.map((q, i) =>
                  answers[i] === q.answer ? null : (
                    <li key={q.id + i} className="py-3">
                      <p className="text-[14.5px] font-[700] leading-snug">{q.stem}</p>
                      <p className="mt-1 text-[14px]">
                        {answers[i] !== null && (
                          <span className="mr-2 rounded-md bg-blush px-1.5 line-through decoration-2">{q.choices[answers[i]!]}</span>
                        )}
                        <span className="rounded-md bg-mint px-1.5 font-[700]">{q.choices[q.answer]}</span>
                      </p>
                      <p className="mt-1 text-[13.5px] leading-snug text-ink/65">{q.why}</p>
                    </li>
                  ),
                )}
              </ul>
            </div>
          )}
        </div>
      )}
          </div>
        </div>
      )}
    </>
  );
}
