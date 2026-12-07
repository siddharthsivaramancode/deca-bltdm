"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { sfx } from "@/lib/sfx";

/* The judge's clipboard. After a role-play round it flips the rubric rows over one by one, counts
   each score up, counts the total, stamps a band ribbon, and throws confetti on a personal best
   (kept per case in localStorage). Skip shows everything at once; so does reduced motion. */

export interface RevealRow {
  id: string;
  label: string;
  score: number;
  max: number;
  group?: string;
}

const GROUP_BG: Record<string, string> = { pi: "bg-butter", solution: "bg-mint", competency: "bg-lilac", overall: "bg-blush" };

export const bandOfTotal = (t: number) =>
  t >= 85 ? { name: "Champion", bg: "bg-lilac", note: "That is a finals-level round." } : t >= 70 ? { name: "Strong", bg: "bg-mint", note: "Most lines are Proficient or better." } : t >= 50 ? { name: "Solid", bg: "bg-butter", note: "A good base. Pick the weakest line and fix that first." } : { name: "Needs work", bg: "bg-blush", note: "Name every indicator out loud and give one number. That alone moves this a lot." };

const bestKey = (id: string) => `verdict.best.${id}`;
export const readBest = (id: string): number | null => {
  if (typeof window === "undefined") return null;
  const v = localStorage.getItem(bestKey(id));
  return v === null ? null : Number(v);
};

function Count({ to, on, instant, ms = 380, tickEvery = 0 }: { to: number; on: boolean; instant: boolean; ms?: number; tickEvery?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (instant || !on) return;
    let raf = 0;
    let lastTick = -1;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const n = Math.round(to * (1 - Math.pow(1 - k, 3)));
      setV(n);
      if (tickEvery && n !== lastTick && n % tickEvery === 0) {
        lastTick = n;
        sfx("tick");
      }
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, on, instant, ms, tickEvery]);
  return <>{instant ? to : on ? v : 0}</>;
}

const COLORS = ["#e86f5b", "#f7d774", "#a6dcc8", "#c4bdf2", "#f5a9b8"];
function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        x: ((i * 37) % 100) - 50,
        y: 140 + ((i * 53) % 120),
        r: ((i * 91) % 720) - 360,
        d: (i % 6) * 0.04,
        c: COLORS[i % COLORS.length],
        w: 7 + (i % 4) * 2,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-24 z-10 flex justify-center overflow-visible">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
          animate={{ x: b.x * 5, y: [0, -b.y, b.y * 1.2], opacity: [1, 1, 0], rotate: b.r, scale: 1 }}
          transition={{ duration: 1.9, delay: b.d, ease: "easeOut" }}
          className="absolute rounded-[2px] border-2 border-ink"
          style={{ background: b.c, width: b.w, height: b.w * 1.4 }}
        />
      ))}
    </div>
  );
}

export function ScoreReveal({ rows, total, caseId, title = "Judge's score sheet", onDone }: { rows: RevealRow[]; total: number; caseId: string; title?: string; onDone?: () => void }) {
  const reduce = !!useReducedMotion();
  const [prev] = useState(() => readBest(caseId));
  const [shown, setShown] = useState(reduce ? rows.length : 0);
  const [totalOn, setTotalOn] = useState(reduce);
  const [ribbon, setRibbon] = useState(reduce);
  const [skipped, setSkipped] = useState(false);
  const instant = reduce || skipped;
  const band = bandOfTotal(total);
  const beat = prev !== null ? total > prev : total >= 70;
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    try {
      localStorage.setItem(bestKey(caseId), String(Math.max(total, prev ?? 0)));
    } catch {}
    onDone?.();
  };

  useEffect(() => {
    if (instant) {
      if (ribbon) finish();
      return;
    }
    const ts: ReturnType<typeof setTimeout>[] = [];
    const STEP = 460;
    sfx("whoosh");
    rows.forEach((_, i) =>
      ts.push(
        setTimeout(() => {
          setShown(i + 1);
          sfx("flip");
        }, 500 + i * STEP),
      ),
    );
    const t1 = 500 + rows.length * STEP + 300;
    ts.push(setTimeout(() => setTotalOn(true), t1));
    ts.push(
      setTimeout(() => {
        setRibbon(true);
        sfx("stamp");
        sfx("reveal");
        if (beat) setTimeout(() => sfx("cheer"), 250);
      }, t1 + 1500),
    );
    return () => ts.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- play once per mount
  }, [instant]);
  useEffect(() => {
    if (ribbon) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once the ribbon lands
  }, [ribbon]);

  const skip = () => {
    setSkipped(true);
    setShown(rows.length);
    setTotalOn(true);
    setRibbon(true);
  };

  return (
    <section className="relative" aria-label="Score reveal">
      {ribbon && beat && !instant && <Confetti />}
      <div className="relative rounded-[26px] border-[3px] border-ink bg-[#fffaf0] pb-4 pt-7 shadow-[0_6px_0_var(--ink)]">
        {/* the clip */}
        <div aria-hidden className="absolute -top-3.5 left-1/2 h-7 w-28 -translate-x-1/2 rounded-xl border-[3px] border-ink bg-coral shadow-[0_3px_0_var(--ink)]">
          <div className="mx-auto mt-1.5 h-2 w-12 rounded-full border-2 border-ink bg-cream" />
        </div>
        <div className="flex items-center justify-between gap-3 px-5">
          <h2 className="text-[17px] font-[820]">{title}</h2>
          {!ribbon && (
            <button onClick={skip} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-[13px] font-[800] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-coral">
              Skip
            </button>
          )}
        </div>
        <ul className="mt-3 space-y-1.5 px-4" style={{ perspective: 800 }}>
          {rows.map((r, i) => {
            const on = i < shown;
            return (
              <li key={r.id} className="h-[38px]">
                {on && (
                  <motion.div
                    initial={instant ? false : { rotateX: -90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    style={{ transformOrigin: "top" }}
                    className={`flex h-full items-center justify-between gap-3 rounded-xl border-2 border-ink px-3 ${GROUP_BG[r.group ?? ""] ?? "bg-white"}`}
                  >
                    <span className="truncate text-[13.5px] font-[750]">{r.label}</span>
                    <span className="shrink-0 text-[15px] font-[820] tabular-nums">
                      <Count to={r.score} on instant={instant} ms={320} />
                      <span className="text-ink/45">/{r.max}</span>
                    </span>
                  </motion.div>
                )}
                {!on && <div aria-hidden className="h-full rounded-xl border-2 border-dashed border-ink/20" />}
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-dashed border-ink/30 px-5 pt-4">
          <div>
            <div className="text-[13px] font-bold text-ink/55">Total</div>
            <div className="text-[40px] font-[850] leading-none tabular-nums" aria-live="polite">
              <Count to={total} on={totalOn} instant={instant} ms={1300} tickEvery={3} />
              <span className="text-[20px] text-ink/45"> / 100</span>
            </div>
          </div>
          <div className="min-h-[56px]">
            {ribbon && (
              <motion.div
                initial={instant ? false : { scale: 2.2, opacity: 0, rotate: -12 }}
                animate={{ scale: 1, opacity: 1, rotate: -3 }}
                transition={{ type: "spring", stiffness: 300, damping: 16 }}
                className={`rounded-2xl border-[3px] border-ink px-4 py-2 text-center shadow-[0_4px_0_var(--ink)] ${band.bg}`}
              >
                <div className="text-[20px] font-[850] leading-none">{band.name}</div>
                <div className="mt-1 max-w-[220px] text-[12.5px] font-[650] leading-tight text-ink/75">{band.note}</div>
              </motion.div>
            )}
          </div>
        </div>
        {ribbon && (
          <p className="mt-3 px-5 text-[14px] font-[750]">
            {prev === null ? (beat ? "Personal best for this case. Nice." : "First score on this case is saved. Beat it next time.") : beat ? `New personal best! You beat ${prev}.` : `Your best on this case is ${prev}.`}
          </p>
        )}
      </div>
    </section>
  );
}
