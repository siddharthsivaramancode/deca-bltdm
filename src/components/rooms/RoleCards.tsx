"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { COMMON_ROLES, ROLE_GROUPS, type RoleGroup } from "@/lib/data/commonRoles";

/* The roles board: the judge is always "the [title]" of a company, and the same dozen titles come
   up again and again. One card per role. Front: who they are. Back: what they care about, the
   numbers they watch, the traps teams fall into, and how to open to them. */

export function RoleCards({ open, onClose, start = "All" }: { open: boolean; onClose: () => void; start?: RoleGroup | "All" }) {
  const [group, setGroup] = useState<RoleGroup | "All">(start);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const roles = useMemo(() => (group === "All" ? COMMON_ROLES : COMMON_ROLES.filter((r) => r.group === group)), [group]);
  const role = roles[Math.min(i, roles.length - 1)];

  const go = (d: number) => {
    setFlipped(false);
    setI((n) => (n + d + roles.length) % roles.length);
  };
  const choose = (g: RoleGroup | "All") => {
    setGroup(g);
    setI(0);
    setFlipped(false);
  };

  // focus the card so the arrow keys work straight away (the parent remounts this on each open)
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => dialog.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if ((e.key === " " || e.key === "Enter") && e.target === dialog.current) {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const chip = (on: boolean) =>
    `rounded-full border-[2.5px] border-ink px-3 py-1 text-[13px] font-[780] transition-transform ${on ? "-translate-y-0.5 bg-ink text-cream shadow-[0_3px_0_#00000033]" : "bg-cream hover:-translate-y-0.5"}`;

  return (
    <AnimatePresence>
      {open && role && (
        <motion.div
          ref={dialog}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Common roles"
          className="fixed inset-0 z-50 overflow-y-auto bg-[#f2a97e] px-4 pb-10 pt-4 text-ink outline-none md:px-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
        >
          <div className="mx-auto max-w-xl">
            <div className="mb-4 flex items-center justify-between gap-3">
              <button onClick={onClose} className="flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1.5 pl-2 pr-3.5 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)]">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M14 8H3M7 3.5 2.5 8 7 12.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Back to the nook
              </button>
              <span className="rounded-full border-[2.5px] border-ink bg-cream px-3 py-1 text-[13px] font-[800] tabular-nums" aria-live="polite">
                {Math.min(i, roles.length - 1) + 1} / {roles.length}
              </span>
            </div>

            <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter roles">
              {(["All", ...ROLE_GROUPS] as const).map((g) => (
                <button key={g} onClick={() => choose(g)} aria-pressed={group === g} className={chip(group === g)}>
                  {g}
                </button>
              ))}
            </div>

            <div className="relative min-h-[min(68vh,520px)] [perspective:1400px]">
              {roles.length > 1 && <div className="absolute inset-0 translate-y-3 rotate-2 rounded-[26px] border-[3px] border-ink bg-cream/70" />}
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={`${group}-${role.id}`}
                  initial={{ y: 40, opacity: 0, rotate: -4 }}
                  animate={{ y: 0, opacity: 1, rotate: 0, rotateY: flipped ? 180 : 0 }}
                  exit={{ x: 120, opacity: 0, rotate: 10 }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  className="absolute inset-0 [transform-style:preserve-3d]"
                >
                  {/* front */}
                  <button
                    onClick={() => setFlipped(true)}
                    aria-hidden={flipped}
                    tabIndex={flipped ? -1 : 0}
                    className="absolute inset-0 flex flex-col items-center justify-center rounded-[26px] border-[3px] border-ink bg-cream p-6 text-center shadow-[0_6px_0_var(--ink)] [backface-visibility:hidden]"
                  >
                    <span className="rounded-full border-2 border-ink px-2.5 py-0.5 text-[12px] font-bold" style={{ background: role.color }}>
                      {role.group}
                    </span>
                    <span className="mt-4 font-display text-[clamp(1.7rem,7vw,2.5rem)] font-[820] leading-tight tracking-[-0.02em]">The {role.title}</span>
                    <span className="mt-3 max-w-sm text-[15px] leading-snug text-ink/75">{role.personaSummary}</span>
                    <span className="mt-5 text-[13.5px] font-semibold text-ink/50">What does this judge care about? Say it, then tap to flip.</span>
                  </button>
                  {/* back */}
                  <div
                    aria-hidden={!flipped}
                    className="absolute inset-0 overflow-y-auto rounded-[26px] border-[3px] border-ink p-5 text-left shadow-[0_6px_0_var(--ink)] [backface-visibility:hidden] [transform:rotateY(180deg)] md:p-6"
                    style={{ background: role.color }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[19px] font-[820] leading-tight">The {role.title}</h3>
                      <button onClick={() => setFlipped(false)} tabIndex={flipped ? 0 : -1} className="shrink-0 text-[12.5px] font-[800] underline underline-offset-2">
                        Flip back
                      </button>
                    </div>
                    <Section title="Top priorities" items={role.topPriorities} />
                    <Section title="Numbers they watch" items={role.keyMetrics} />
                    <Section title="Legal and ethical traps" items={role.commonLegalEthicalTraps} />
                    <div className="mt-3 rounded-2xl border-[2.5px] border-ink bg-cream p-3">
                      <div className="text-[12px] font-bold text-ink/55">How to open</div>
                      <p className="mt-0.5 text-[14px] font-[650] leading-snug">&ldquo;{role.sampleOpeningPitch}&rdquo;</p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button onClick={() => go(-1)} className="rounded-full border-[2.5px] border-ink bg-cream px-4 py-2 text-[14px] font-[800] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none" aria-label="Previous role">
                Previous
              </button>
              <span className="text-center text-[12.5px] font-semibold text-ink/60">← → to move, space to flip, Esc to close</span>
              <button onClick={() => go(1)} className="rounded-full border-[2.5px] border-ink bg-cream px-4 py-2 text-[14px] font-[800] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none" aria-label="Next role">
                Next
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <div className="mt-3">
      <div className="text-[12px] font-bold text-ink/60">{title}</div>
      <ul className="mt-1 space-y-1">
        {items.map((t) => (
          <li key={t} className="rounded-xl border-2 border-ink/25 bg-cream/80 px-2.5 py-1.5 text-[13.5px] leading-snug">
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
