"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { BTN, CARD } from "./RoomShell";
import { useShared } from "@/lib/team";

interface Clock {
  running: boolean;
  /** when it hits zero, while running */
  endAt: number;
  /** seconds left, while paused */
  left: number;
}

/** A countdown that keeps true time (not interval drift), with a little panic at the end.
    With `sync`, both partners on a team share the one clock: either can start, pause or reset it. */
export function Timer({ minutes, label, onDone, autoStart = false, sync }: { minutes: number; label: string; onDone?: () => void; autoStart?: boolean; sync?: string }) {
  const total = minutes * 60;
  const idle: Clock = { running: false, endAt: 0, left: total };
  const [local, setLocal] = useState<Clock>(() => (autoStart ? { running: true, endAt: Date.now() + total * 1000, left: total } : idle));
  const [remote, setRemote] = useShared<Clock | null>(`timer.${sync ?? "-"}`, null);
  const clock = sync ? (remote ?? idle) : local;
  const setClock = (c: Clock) => (sync ? setRemote(c) : setLocal(c));
  const [now, setNow] = useState(() => Date.now());
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  const left = clock.running ? Math.max(0, Math.min(total, Math.round((clock.endAt - now) / 1000))) : clock.left;
  const running = clock.running && left > 0;

  useEffect(() => {
    if (!clock.running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [clock.running]);

  // ring once when it reaches zero (on both partners' screens)
  const rang = useRef(false);
  useEffect(() => {
    if (left > 0) rang.current = false;
    else if (!rang.current && (clock.running || clock.left === 0)) {
      rang.current = true;
      doneRef.current?.();
    }
  }, [left, clock.running, clock.left]);

  const toggle = () => {
    const t = Date.now();
    setNow(t);
    setClock(running ? { running: false, endAt: 0, left } : { running: true, endAt: t + left * 1000, left });
  };

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const late = left <= 120 && left > 0;
  const frac = left / total;

  return (
    <div className={`${CARD} p-5`}>
      <div className="flex items-center justify-between">
        <span className="text-[14px] font-[750] text-ink/60">{label}</span>
        <span className="text-[13px] font-semibold text-ink/50">{minutes} min</span>
      </div>
      <motion.div
        animate={late && running ? { rotate: [0, -1.5, 1.5, 0] } : { rotate: 0 }}
        transition={{ duration: 0.4, repeat: late && running ? Infinity : 0, repeatDelay: 0.6 }}
        className={`mt-2 font-display text-[clamp(3.5rem,16vw,5.5rem)] font-[820] leading-none tracking-[-0.03em] tabular-nums ${late ? "text-coral" : "text-ink"}`}
      >
        {mm}:{ss}
      </motion.div>
      <div className="mt-4 h-3.5 overflow-hidden rounded-full border-[2.5px] border-ink bg-white">
        <div className="h-full rounded-full bg-ink transition-[width] duration-300" style={{ width: `${frac * 100}%` }} />
      </div>
      <div className="mt-5 flex gap-2.5">
        <button onClick={toggle} disabled={left === 0} className={`${BTN} flex-1 ${running ? "bg-butter" : "bg-coral text-cream"}`}>
          {running ? "Pause" : left === total ? "Start the clock" : "Keep going"}
        </button>
        <button
          onClick={() => setClock(idle)}
          className={`${BTN} bg-white`}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
