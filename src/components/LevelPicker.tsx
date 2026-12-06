"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LEVELS, levelInfo, useLevel } from "@/lib/level";

/** The "Training for: District" pill. Opens a small card to switch levels. */
export function LevelPicker({ className = "" }: { className?: string }) {
  const [level, setLevel] = useLevel();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const cur = levelInfo(level);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className={`pointer-events-auto relative ${className}`}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-cream py-1 pl-1.5 pr-3 text-[13px] font-[750] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none"
      >
        <span className="rounded-full border-2 border-ink px-2 py-px text-[12px] font-[800]" style={{ background: cur.color }}>
          {cur.name}
        </span>
        <span className="hidden sm:inline">level</span>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={open ? "rotate-180" : ""}>
          <path d="M1.5 3.5 5 7l3.5-3.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: -6, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -6, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(86vw,330px)] rounded-[20px] border-[3px] border-ink bg-cream p-2.5 text-left text-ink shadow-[0_5px_0_var(--ink)]"
          >
            <p className="px-1.5 pb-1.5 text-[12.5px] font-bold text-ink/55">Which level are you training for?</p>
            {LEVELS.map((l) => (
              <button
                key={l.id}
                onClick={() => {
                  setLevel(l.id);
                  setOpen(false);
                }}
                className={`mb-1.5 block w-full rounded-2xl border-[2.5px] p-2.5 text-left last:mb-0 ${l.id === level ? "border-ink" : "border-transparent hover:border-ink/30"}`}
                style={{ background: l.id === level ? l.color : undefined }}
              >
                <span className="block text-[15px] font-[820]">{l.name}</span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-ink/70">{l.blurb}</span>
                <span className="mt-1 block text-[12px] font-[700] leading-snug">{l.feature}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
