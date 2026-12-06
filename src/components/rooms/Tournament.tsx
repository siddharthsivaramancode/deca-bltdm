"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { casesAt, type PracticeCase } from "@/lib/data/cases";
import { latestExamScore } from "@/lib/progress";
import { field, placeOf, type Entry } from "@/lib/sim";
import { BTN, CARD } from "./RoomShell";
import { EventRun, type RunResult } from "./EventRun";

/* State's Tournament Day. A surprise case in a preliminary section of 10 teams; the top two make
   finals, where the role-play score resets and only the exam carries over. Then a fresh case in
   front of a finals field, with the ICDC line at about the top six. */

type Stage = "intro" | "prelim" | "prelimResult" | "final" | "finalResult";
const SECTION = 10;
const ADVANCE = 2;
const FINALISTS = 12;
const ICDC_LINE = 6;
const KEY = "verdict.tournament.v1";

const pick = (not: string[] = []) => {
  const pool = casesAt("state").filter((c) => !not.includes(c.id)); // State-level cases only
  return pool[Math.floor(Math.random() * pool.length)];
};

export function Tournament({ onClose }: { onClose: () => void }) {
  const [stage, setStage] = useState<Stage>("intro");
  // only ever mounted on the client, after a click, so localStorage is safe to read here
  const [first] = useState(() => latestExamScore());
  const [exam, setExam] = useState(first ?? 70);
  const realExam = first !== null;
  const [prelimCase, setPrelimCase] = useState<PracticeCase | null>(null);
  const [finalCase, setFinalCase] = useState<PracticeCase | null>(null);
  const [prelim, setPrelim] = useState<{ r: RunResult; list: Entry[] } | null>(null);
  const [final, setFinal] = useState<{ r: RunResult; list: Entry[] } | null>(null);


  const begin = () => {
    setPrelimCase(pick());
    setStage("prelim");
  };
  const prelimDone = (r: RunResult) => {
    setPrelim({ r, list: field(SECTION - 1, [70, 10], [68, 11], { exam, rp: r.rp }) });
    setStage("prelimResult");
  };
  const toFinal = () => {
    setFinalCase(pick(prelimCase ? [prelimCase.id] : []));
    setStage("final");
  };
  const finalDone = (r: RunResult) => {
    const list = field(FINALISTS - 1, [80, 7], [78, 7], { exam, rp: r.rp });
    setFinal({ r, list });
    setStage("finalResult");
    try {
      const prev = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      localStorage.setItem(KEY, JSON.stringify([{ at: Date.now(), prelim: prelim?.r.rp, final: r.rp, place: placeOf(list), exam }, ...prev].slice(0, 20)));
    } catch {}
  };

  const place = prelim ? placeOf(prelim.list) : 0;
  const finalPlace = final ? placeOf(final.list) : 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#a6dcc8] px-4 pb-12 pt-4 text-ink md:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <button onClick={onClose} className="flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1.5 pl-2 pr-3.5 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)]">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M14 8H3M7 3.5 2.5 8 7 12.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Leave Tournament Day
          </button>
          <span className="rounded-full border-[2.5px] border-ink bg-cream px-3 py-1 text-[13px] font-[800]">State: Tournament Day</span>
        </div>

        {stage === "intro" && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`${CARD} mx-auto max-w-2xl p-6`}>
            <h1 className="font-display text-[34px] font-[820] leading-tight">Tournament Day</h1>
            <p className="mt-2 text-[15.5px] leading-relaxed text-ink/75">
              A practice run of how State works. You draw a surprise case and only learn its area when you open it. You present to one judge in a section of {SECTION} teams, and only the top {ADVANCE} make finals.
            </p>
            <ol className="mt-4 space-y-2 text-[14.5px] leading-snug">
              <li>
                <b>Preliminary round.</b> 30 minutes of prep, then 15 minutes with the judge. Their two questions come out of those 15 minutes.
              </li>
              <li>
                <b>Finals, if you make it.</b> A brand-new case. Your role-play score resets; only your exam carries over.
              </li>
              <li>
                <b>The ICDC line.</b> Around the top {ICDC_LINE} in the event go on to ICDC (it varies by state).
              </li>
            </ol>
            <div className="mt-4 rounded-2xl border-[2.5px] border-ink bg-white p-3.5">
              <div className="text-[13.5px] font-[800]">Your exam score</div>
              {realExam ? (
                <p className="mt-0.5 text-[14px] text-ink/70">
                  Using your latest Test Hall score: <b>{exam}</b>.
                </p>
              ) : (
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[14px]">
                  <span className="text-ink/70">No Test Hall score yet, so set a guess:</span>
                  <input type="number" min={0} max={100} value={exam} onChange={(e) => setExam(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} className="w-20 rounded-xl border-2 border-ink px-2 py-1 font-[750]" />
                </div>
              )}
              <p className="mt-1.5 text-[12.5px] text-ink/55">Your total is exam + 2 × role-play, out of 300. One role-play point is worth two exam points.</p>
            </div>
            <button onClick={begin} className={`${BTN} mt-5 bg-coral text-cream`}>
              Draw my surprise case
            </button>
          </motion.div>
        )}

        {stage === "prelim" && prelimCase && <EventRun key="prelim" c={prelimCase} mode="state" round="Preliminary round" onDone={prelimDone} />}

        {stage === "prelimResult" && prelim && (
          <Result
            title={place <= ADVANCE ? `You made finals! ${ordinal(place)} in your section.` : `${ordinal(place)} in your section. Not quite through.`}
            note={
              place <= ADVANCE
                ? "Only the top two go through. Next is a fresh case, and your role-play score starts from zero."
                : `The top ${ADVANCE} advanced. You needed ${needed(prelim.list, ADVANCE)} more points, which is ${Math.ceil(needed(prelim.list, ADVANCE) / 2)} role-play points.`
            }
            list={prelim.list}
            line={ADVANCE}
            lineLabel="Finals line"
            r={prelim.r}
          >
            {place <= ADVANCE ? (
              <button onClick={toFinal} className={`${BTN} bg-coral text-cream`}>
                On to finals
              </button>
            ) : (
              <button onClick={() => setStage("intro")} className={`${BTN} bg-butter`}>
                Run Tournament Day again
              </button>
            )}
          </Result>
        )}

        {stage === "final" && finalCase && <EventRun key="final" c={finalCase} mode="state" round="Finals: a fresh case" onDone={finalDone} />}

        {stage === "finalResult" && final && (
          <Result
            title={finalPlace <= ICDC_LINE ? `${ordinal(finalPlace)} overall. That's an ICDC spot!` : `${ordinal(finalPlace)} overall in finals.`}
            note={
              finalPlace <= ICDC_LINE
                ? "Around the top six qualify for ICDC. Do it on two unrelated cases in one day and you're ready."
                : `The ICDC line was ${ordinal(ICDC_LINE)}. You were ${needed(final.list, ICDC_LINE)} points short: ${Math.ceil(needed(final.list, ICDC_LINE) / 2)} role-play points or ${needed(final.list, ICDC_LINE)} exam points.`
            }
            list={final.list}
            line={ICDC_LINE}
            lineLabel="ICDC line"
            r={final.r}
          >
            <button onClick={() => setStage("intro")} className={`${BTN} bg-butter`}>
              Run another Tournament Day
            </button>
            <button onClick={onClose} className={`${BTN} bg-white`}>
              Back to the Courtroom
            </button>
          </Result>
        )}
      </div>
    </div>
  );
}

export const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
/** Points you'd have needed to reach place `line`. */
export const needed = (list: Entry[], line: number) => {
  const me = list.find((e) => e.you)!;
  return Math.max(1, list[line - 1].total - me.total + 1);
};

export function Result({ title, note, list, line, lineLabel, r, children }: { title: string; note: string; list: Entry[]; line: number; lineLabel: string; r: RunResult; children: React.ReactNode }) {
  const tips = [
    r.covered < 5 && `You covered ${r.covered} of 5 indicators. Every one you skip caps that line at Novice.`,
    !r.bothAnswered && "Only one partner answered questions. Split them before you walk in.",
  ].filter(Boolean) as string[];
  return (
    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mx-auto grid max-w-4xl gap-4 md:grid-cols-[1fr_1.1fr]">
      <div className={`${CARD} p-6`}>
        <h2 className="font-display text-[28px] font-[820] leading-tight">{title}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{note}</p>
        <div className="mt-4 flex gap-3">
          <div className="rounded-2xl border-[2.5px] border-ink bg-white px-3 py-2">
            <div className="text-[12px] font-bold text-ink/55">Role-play</div>
            <div className="text-[22px] font-[820] tabular-nums">{r.rp}/100</div>
          </div>
          <div className="rounded-2xl border-[2.5px] border-ink bg-white px-3 py-2">
            <div className="text-[12px] font-bold text-ink/55">Total</div>
            <div className="text-[22px] font-[820] tabular-nums">{list.find((e) => e.you)!.total}/300</div>
          </div>
        </div>
        {tips.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {tips.map((t) => (
              <li key={t} className="rounded-xl border-2 border-ink bg-blush px-3 py-2 text-[13.5px] font-[650] leading-snug">
                {t}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-wrap gap-2">{children}</div>
      </div>
      <div className={`${CARD} p-4`}>
        <div className="mb-2 text-[13px] font-bold text-ink/55">The standings (other teams are simulated)</div>
        <ol className="space-y-1">
          {list.map((e, i) => (
            <li key={e.name + i}>
              {i === line && (
                <div className="my-1.5 flex items-center gap-2 text-[11.5px] font-[800] text-coral">
                  <span className="h-[2px] flex-1 bg-coral" />
                  {lineLabel}
                  <span className="h-[2px] flex-1 bg-coral" />
                </div>
              )}
              <div className={`flex items-center justify-between rounded-xl px-3 py-1.5 text-[14px] ${e.you ? "border-[2.5px] border-ink bg-butter font-[800]" : "bg-white/70"}`}>
                <span>
                  <span className="mr-2 inline-block w-6 tabular-nums text-ink/50">{i + 1}</span>
                  {e.name}
                </span>
                <span className="tabular-nums">{e.total}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </motion.div>
  );
}
