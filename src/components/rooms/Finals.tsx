"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { casesAt, type PracticeCase } from "@/lib/data/cases";
import { latestExamScore } from "@/lib/progress";
import { field, placeOf, type Entry } from "@/lib/sim";
import { BTN, CARD } from "./RoomShell";
import { EventRun, type RunResult } from "./EventRun";
import { Result, needed, ordinal } from "./Tournament";

/* ICDC's Finals Simulator. An unseen case with no hints, an expert judge who cuts in and asks
   probing follow-ups, then a ranking against 19 other finalists. The top 10 walk the stage. */

type Stage = "intro" | "run" | "result";
const FIELD = 20;
const STAGE_LINE = 10;
const KEY = "verdict.finals.v1";

const JUDGES = [
  { role: "vice president of operations at a regional logistics company", wants: "numbers, timelines and who owns each step" },
  { role: "corporate counsel at a consumer-goods company", wants: "the exact law or rule, and how you'd lower the risk" },
  { role: "chief compliance officer at a credit union", wants: "an ethical reason you can defend, not just a legal one" },
  { role: "owner of a 14-location franchise group", wants: "ideas that work on Monday morning and don't cost a fortune" },
];

export function Finals({ onClose }: { onClose: () => void }) {
  const [stage, setStage] = useState<Stage>("intro");
  // only ever mounted on the client, after a click, so localStorage is safe to read here
  const [first] = useState(() => latestExamScore());
  const [exam, setExam] = useState(first ?? 82);
  const realExam = first !== null;
  const [c, setC] = useState<PracticeCase | null>(null);
  const [judge] = useState(() => JUDGES[Math.floor(Math.random() * JUDGES.length)]);
  const [out, setOut] = useState<{ r: RunResult; list: Entry[] } | null>(null);


  const begin = () => {
    const pool = casesAt("icdc");
    setC(pool[Math.floor(Math.random() * pool.length)]);
    setStage("run");
  };
  const done = (r: RunResult) => {
    const list = field(FIELD - 1, [84, 6], [82, 6], { exam, rp: r.rp });
    setOut({ r, list });
    setStage("result");
    try {
      const prev = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      localStorage.setItem(KEY, JSON.stringify([{ at: Date.now(), rp: r.rp, place: placeOf(list), exam, standout: r.checks }, ...prev].slice(0, 20)));
    } catch {}
  };

  const place = out ? placeOf(out.list) : 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#c9b8e8] px-4 pb-12 pt-4 text-ink md:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <button onClick={onClose} className="flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1.5 pl-2 pr-3.5 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)]">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M14 8H3M7 3.5 2.5 8 7 12.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Leave the finals
          </button>
          <span className="rounded-full border-[2.5px] border-ink bg-cream px-3 py-1 text-[13px] font-[800]">ICDC: Finals Simulator</span>
        </div>

        {stage === "intro" && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`${CARD} mx-auto max-w-2xl p-6`}>
            <h1 className="font-display text-[34px] font-[820] leading-tight">Finals at ICDC</h1>
            <p className="mt-2 text-[15.5px] leading-relaxed text-ink/75">
              You made the final {FIELD}. Everyone left can cover five indicators. What wins now is the idea nobody else had, backed up when the judge pushes on it.
            </p>
            <div className="mt-4 rounded-2xl border-[2.5px] border-ink bg-white p-4">
              <div className="text-[12.5px] font-bold text-ink/55">Your judge today</div>
              <div className="mt-0.5 text-[17px] font-[820] leading-snug">The judge is the {judge.role}.</div>
              <p className="mt-2 text-[14px] leading-snug">
                Wants to hear <b>{judge.wants}</b>. Expect them to cut in twice while you present, and for one of their two questions to be a follow-up that isn&apos;t in the case.
              </p>
            </div>
            <ul className="mt-4 space-y-1.5 text-[14.5px] leading-snug">
              <li>• No outline, no hints, no area announced.</li>
              <li>• The form is tougher: three stand-out checks the judge looks for on top of the rubric.</li>
              <li>• Top {STAGE_LINE} of {FIELD} walk the stage.</li>
            </ul>
            <div className="mt-4 rounded-2xl border-[2.5px] border-ink bg-white p-3.5 text-[14px]">
              {realExam ? (
                <span>
                  Exam score carried in from your latest Test Hall run: <b>{exam}</b>.
                </span>
              ) : (
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-ink/70">No Test Hall score yet. Your exam guess:</span>
                  <input type="number" min={0} max={100} value={exam} onChange={(e) => setExam(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} className="w-20 rounded-xl border-2 border-ink px-2 py-1 font-[750]" />
                </span>
              )}
            </div>
            <button onClick={begin} className={`${BTN} mt-5 bg-coral text-cream`}>
              Open the sealed case
            </button>
          </motion.div>
        )}

        {stage === "run" && c && <EventRun c={c} mode="icdc" round="ICDC finals" onDone={done} />}

        {stage === "result" && out && (
          <Result
            title={place <= 3 ? `${ordinal(place)} at ICDC. Glass on the stage!` : place <= STAGE_LINE ? `${ordinal(place)}. You walk the stage.` : `${ordinal(place)} of ${FIELD} finalists.`}
            note={
              place <= STAGE_LINE
                ? `The top ${STAGE_LINE} are called up. ${out.r.checks < 3 ? "To climb higher, hit every stand-out check." : "That's a winning run. Now do it on a case from a different area."}`
                : `The stage line was ${ordinal(STAGE_LINE)}: ${needed(out.list, STAGE_LINE)} points away, or ${Math.ceil(needed(out.list, STAGE_LINE) / 2)} role-play points. At this level that's usually one sharper idea or one better answer under pressure.`
            }
            list={out.list}
            line={STAGE_LINE}
            lineLabel="Stage line"
            r={out.r}
          >
            <button onClick={() => setStage("intro")} className={`${BTN} bg-butter`}>
              Another finals case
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
