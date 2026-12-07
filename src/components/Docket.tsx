"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { sfx } from "@/lib/sfx";
import { XP, useDocket, useXP } from "@/lib/xp";

/** Streak flame + "Docket" button; opens a toon clipboard card with today's three tasks. */
export function Docket() {
  const [open, setOpen] = useState(false);
  const d = useDocket();
  const { streak } = useXP();
  const reduce = useReducedMotion();
  const prev = useRef<number | null>(null);

  // a little fanfare when the streak grows
  useEffect(() => {
    if (prev.current !== null && streak > prev.current) sfx("streak");
    prev.current = streak;
  }, [streak]);

  // and when a task is ticked off
  const doneRef = useRef<number | null>(null);
  useEffect(() => {
    if (doneRef.current !== null && d.doneCount > doneRef.current) sfx(d.all ? "cheer" : "correct");
    doneRef.current = d.doneCount;
  }, [d.doneCount, d.all]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  return (
    <>
      <button
        onClick={() => {
          sfx("click");
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        className="pointer-events-auto flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1 pl-2 pr-3 text-[13px] font-[800] text-ink shadow-[0_3px_0_var(--ink)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-y-0.5 active:shadow-none"
      >
        <Flame lit={streak > 0} />
        <span>{streak}</span>
        <span className="text-ink/70">Docket {d.doneCount}/3</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Today's docket"
            initial={{ opacity: 0, y: reduce ? 0 : -10, rotate: reduce ? 0 : 2 }}
            animate={{ opacity: 1, y: 0, rotate: reduce ? 0 : 1 }}
            exit={{ opacity: 0, y: reduce ? 0 : -8 }}
            className="pointer-events-auto absolute right-0 top-full z-40 mt-3 w-[min(86vw,320px)] rounded-[22px] border-[3px] border-ink bg-[#c99a74] p-3 pt-5 text-ink shadow-[0_6px_0_var(--ink)]"
          >
            <span aria-hidden className="absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 rounded-md border-[2.5px] border-ink bg-[#a8a2b8]" />
            <div className="rounded-[14px] border-2 border-ink bg-cream p-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-[18px] font-[830]">Today&apos;s docket</h2>
                <span className="flex items-center gap-1 text-[13px] font-[800]"><Flame lit={streak > 0} /> {streak} day{streak === 1 ? "" : "s"}</span>
              </div>
              <p className="text-[13px] text-ink/70">Focus area: {d.focus}</p>
              <ul className="mt-2 space-y-2">
                {d.tasks.map((t) => (
                  <li key={t.id} className={`flex items-center gap-2.5 rounded-xl border-2 border-ink px-2.5 py-2 ${t.done ? "bg-mint/60" : "bg-white"}`}>
                    <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 border-ink bg-cream text-[15px] font-[900] leading-none">{t.done ? "✓" : ""}</span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[14px] font-[750] leading-tight ${t.done ? "line-through decoration-2" : ""}`}>{t.text}</span>
                      {t.goal > 1 && (
                        <span className="mt-1 block h-2 overflow-hidden rounded-full border-2 border-ink bg-white">
                          <span className="block h-full bg-coral transition-[width] duration-500" style={{ width: `${(t.have / t.goal) * 100}%` }} />
                        </span>
                      )}
                    </span>
                    <span className="text-[13px] font-[800] text-ink/70">{t.goal > 1 ? `${t.have}/${t.goal}` : `+${XP.docketTask}`}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[13px] font-[700]">
                {d.all ? "All done. Nice work, see you tomorrow." : `Finish all three for a +${XP.docketAll} XP bonus.`}
              </p>
            </div>
            <button onClick={() => setOpen(false)} className="mt-2 w-full rounded-full border-[2.5px] border-ink bg-cream py-1.5 text-[14px] font-[800] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink">
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Flame({ lit }: { lit: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
      <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 2 3 1-2 1-5 1-8z" fill={lit ? "#e86f5b" : "#d9d5e3"} stroke="#2b2440" strokeWidth="2" strokeLinejoin="round" />
      {lit && <path d="M12 12c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#f7c948" stroke="#2b2440" strokeWidth="1.5" strokeLinejoin="round" />}
    </svg>
  );
}
