"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { sfx } from "@/lib/sfx";
import { STAGE_NAME, XP_PER_LEVEL, useXP, type Stage } from "@/lib/xp";

const STAGE_CARD: Record<Stage, { title: string; line: string; color: string }> = {
  district: { title: "Welcome to District", line: "Your journey starts here.", color: "var(--butter, #f7d774)" },
  state: { title: "Welcome to State", line: "The convention hall is open. Bigger rooms, tougher judges.", color: "var(--mint, #8fd6b5)" },
  icdc: { title: "Welcome to ICDC", line: "The big arena. You earned every step of the way.", color: "var(--lilac, #c5b3f0)" },
};
const CONFETTI = ["#e86f5b", "#f7c948", "#8fd6b5", "#c5b3f0", "#fff3e0"];

/** Level chip, "+N XP" toasts and the stage-up card. Drop it anywhere inside the world overlay. */
export function XPHud() {
  const { level, intoLevel, stage } = useXP();
  const reduce = useReducedMotion();
  const [gain, setGain] = useState<{ id: number; n: number; why: string } | null>(null);
  const [up, setUp] = useState<Stage | null>(null);

  useEffect(() => {
    let id = 0;
    let t: ReturnType<typeof setTimeout>;
    const onXp = (e: Event) => {
      const d = (e as CustomEvent<{ n: number; why: string }>).detail;
      if (!d || d.n <= 0) return;
      setGain({ id: ++id, n: d.n, why: d.why });
      clearTimeout(t);
      t = setTimeout(() => setGain(null), 2600);
    };
    const onUp = (e: Event) => {
      const s = (e as CustomEvent<{ stage: Stage }>).detail?.stage;
      if (!s) return;
      setUp(s);
      sfx("levelup");
    };
    window.addEventListener("verdict:xp", onXp);
    window.addEventListener("verdict:stage-up", onUp);
    return () => {
      clearTimeout(t);
      window.removeEventListener("verdict:xp", onXp);
      window.removeEventListener("verdict:stage-up", onUp);
    };
  }, []);

  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        x: ((i * 37) % 100) + (i % 3) * 0.7,
        d: (i % 9) * 0.12,
        r: (i * 53) % 360,
        c: CONFETTI[i % CONFETTI.length],
        s: 8 + (i % 4) * 3,
      })),
    [],
  );

  return (
    <>
      <div className="pointer-events-none relative" aria-label={`Level ${level}, ${STAGE_NAME[stage]} stage`}>
        <div className="flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1 pl-1 pr-3 text-ink shadow-[0_3px_0_var(--ink)]">
          <span className="grid h-7 min-w-7 place-items-center rounded-full border-2 border-ink bg-butter px-1 text-[13px] font-[820]">{level}</span>
          <span className="flex flex-col gap-0.5">
            <span className="text-[13px] font-[800] leading-none">{STAGE_NAME[stage]}</span>
            <span className="h-2 w-20 overflow-hidden rounded-full border-2 border-ink bg-white">
              <span className="block h-full bg-coral transition-[width] duration-500" style={{ width: `${(intoLevel / XP_PER_LEVEL) * 100}%` }} />
            </span>
          </span>
        </div>
        <AnimatePresence>
          {gain && (
            <motion.div
              key={gain.id}
              role="status"
              initial={{ opacity: 0, y: reduce ? 0 : 6, scale: 0.9 }}
              animate={{ opacity: 1, y: reduce ? 0 : -4, scale: 1 }}
              exit={{ opacity: 0, y: reduce ? 0 : -14 }}
              className="absolute right-0 top-full mt-2 whitespace-nowrap rounded-full border-[2.5px] border-ink bg-mint px-3 py-1 text-[13px] font-[800] text-ink shadow-[0_3px_0_var(--ink)]"
            >
              +{gain.n} XP
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {up && (
          <motion.div
            role="dialog"
            aria-label={STAGE_CARD[up].title}
            className="pointer-events-auto fixed inset-0 z-[60] grid place-items-center bg-ink/45 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {!reduce &&
              pieces.map((p, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="absolute top-0 block rounded-[2px] border border-ink"
                  style={{ left: `${p.x}%`, width: p.s, height: p.s * 0.6, background: p.c }}
                  initial={{ y: -30, rotate: 0, opacity: 1 }}
                  animate={{ y: "105vh", rotate: p.r + 540, opacity: [1, 1, 0.8] }}
                  transition={{ duration: 2.6 + (i % 5) * 0.3, delay: p.d, ease: "easeIn" }}
                />
              ))}
            <motion.div
              initial={{ scale: reduce ? 1 : 0.7, rotate: reduce ? 0 : -4, y: reduce ? 0 : 30 }}
              animate={{ scale: 1, rotate: reduce ? 0 : -1.5, y: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 16 }}
              className="w-[min(92vw,420px)] rounded-[28px] border-[3px] border-ink p-6 text-center text-ink shadow-[0_8px_0_var(--ink)]"
              style={{ background: STAGE_CARD[up].color }}
            >
              <div className="text-[13px] font-[800] uppercase tracking-wider text-ink/70">New stage</div>
              <div className="font-display mt-1 text-[clamp(2rem,8vw,3rem)] font-[820] leading-none tracking-[-0.03em]">{STAGE_CARD[up].title}</div>
              <p className="mt-3 text-[15px] font-[650] leading-snug text-ink/80">{STAGE_CARD[up].line}</p>
              <button
                autoFocus
                onClick={() => setUp(null)}
                className="mt-5 rounded-full border-[2.5px] border-ink bg-cream px-6 py-2 text-[15px] font-[800] shadow-[0_4px_0_var(--ink)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-y-0.5 active:shadow-none"
              >
                Let&apos;s go
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
