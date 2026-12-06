"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { createTeam, inviteLink, joinTeam, leaveTeam, useTeam } from "@/lib/team";

const PLACES: Record<string, string> = {
  "/world": "the lobby",
  "/case": "the Prep Room",
  "/court": "the Courtroom",
  "/test": "the Test Hall",
  "/buzz": "the Buzzer Room",
  "/drill": "the Drill Room",
  "/learn": "the Study Nook",
  "/library": "the Library",
  "/trophy": "the Trophy Room",
};
const placeOf = (path: string) => PLACES[path] ?? "the app";

/** The partner pill: make a team, share the code, see when your partner's on and where they are. */
export function TeamPill({ className = "" }: { className?: string }) {
  const t = useTeam();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const on = !!t.partner;
  const copy = async () => {
    if (!t.team) return;
    try {
      await navigator.clipboard.writeText(inviteLink(t.team.code));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };
  const exams = [t.me?.exam, t.partner?.exam].filter((x): x is number => typeof x === "number");

  return (
    <div ref={box} className={`pointer-events-auto relative ${className}`}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-cream py-1 pl-2 pr-3 text-[13px] font-[750] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none"
      >
        <span aria-hidden className={`h-2.5 w-2.5 rounded-full border-2 border-ink ${on ? "bg-mint" : t.team ? "bg-butter" : "bg-white"}`} />
        {t.team ? (on ? t.partner!.name : "Waiting for partner") : "Invite partner"}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: -6, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -6, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(88vw,330px)] rounded-[20px] border-[3px] border-ink bg-cream p-3.5 text-left text-ink shadow-[0_5px_0_var(--ink)]"
          >
            {!t.team ? (
              <>
                <p className="text-[15px] font-[820]">Practice together</p>
                <p className="mt-0.5 text-[13px] leading-snug text-ink/65">Share one case, your notes, the split and the clock, then present from two phones or laptops, each on your own mic.</p>
                <button onClick={createTeam} className="mt-3 w-full rounded-2xl border-[2.5px] border-ink bg-coral py-2 text-[14.5px] font-[820] text-cream shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none">
                  Make a team
                </button>
                <div className="mt-3 text-[12.5px] font-bold text-ink/55">Got a code from your partner?</div>
                <form
                  className="mt-1 flex gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (code.trim().length >= 4) joinTeam(code);
                  }}
                >
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    maxLength={5}
                    placeholder="ABC12"
                    aria-label="Team code"
                    className="w-full rounded-xl border-2 border-ink bg-white px-2.5 py-1.5 font-[800] uppercase tracking-[0.2em] outline-none focus:bg-mint/20"
                  />
                  <button className="rounded-xl border-2 border-ink bg-butter px-3 text-[13.5px] font-[800]">Join</button>
                </form>
              </>
            ) : (
              <>
                <div className="flex items-baseline justify-between">
                  <span className="text-[13px] font-bold text-ink/55">Team code</span>
                  <span className="text-[12px] font-[700] text-ink/45">{t.online ? (t.connected ? "Connected" : "Connecting…") : "This computer only"}</span>
                </div>
                <div className="mt-0.5 font-display text-[34px] font-[820] leading-none tracking-[0.12em]">{t.team.code}</div>
                <button onClick={copy} className="mt-2.5 w-full rounded-2xl border-[2.5px] border-ink bg-butter py-1.5 text-[14px] font-[800] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none">
                  {copied ? "Link copied" : "Copy invite link"}
                </button>
                <ul className="mt-3 space-y-1.5">
                  {[t.me, t.partner].map((m, i) =>
                    m ? (
                      <li key={m.id} className="flex items-center justify-between gap-2 rounded-xl border-2 border-ink/20 bg-white px-2.5 py-1.5">
                        <span className="text-[13.5px] font-[750]">
                          <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${m.seat === "a" ? "bg-butter" : "bg-lilac"} ring-2 ring-ink`} />
                          {m.name}
                          {i === 0 && <span className="font-[600] text-ink/45"> (you)</span>}
                        </span>
                        <span className="text-[12px] text-ink/55">{i === 0 ? (m.exam !== null ? `exam ${m.exam}` : "") : `in ${placeOf(m.room)}`}</span>
                      </li>
                    ) : (
                      <li key={i} className="rounded-xl border-2 border-dashed border-ink/30 px-2.5 py-1.5 text-[13px] text-ink/50">
                        Your partner shows up here when they open the link.
                      </li>
                    ),
                  )}
                </ul>
                {exams.length === 2 && (
                  <p className="mt-2.5 text-[13px] leading-snug">
                    Team exam average: <b className="tabular-nums">{Math.round((exams[0] + exams[1]) / 2)}</b>. DECA adds both exam scores to your role-play, so each point counts.
                  </p>
                )}
                {!t.online && (
                  <p className="mt-2.5 rounded-xl bg-blush/60 px-2.5 py-1.5 text-[12px] leading-snug">
                    Online play isn&apos;t switched on yet, so this only links tabs on this computer.
                  </p>
                )}
                <button onClick={leaveTeam} className="mt-3 text-[13px] font-[800] underline underline-offset-2">
                  Leave the team
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
