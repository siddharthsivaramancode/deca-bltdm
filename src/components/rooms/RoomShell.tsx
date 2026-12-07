"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { roomById, type RoomId } from "@/lib/rooms";

export const CARD = "rounded-[26px] border-[3px] border-ink bg-cream shadow-[0_6px_0_var(--ink)]";
export const BTN =
  "rounded-full border-[3px] border-ink px-5 py-2.5 text-[15px] font-[750] shadow-[0_4px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-none disabled:opacity-40 disabled:hover:translate-y-0";

/** Every room: its colour as the wall, a way back to the lobby, content on paper cards. */
export function RoomShell({ id, children, aside }: { id: RoomId; children: React.ReactNode; aside?: React.ReactNode }) {
  const room = roomById(id);
  return (
    <div className="relative min-h-[100svh] overflow-x-hidden text-ink" style={{ background: room.color }}>
      <div aria-hidden className="paper-grain pointer-events-none fixed inset-0" />
      {/* the room opens out of the door's colour */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-40"
        style={{ background: room.color }}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
      />
      <header className="relative z-10 mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 pt-4 md:px-6 md:pt-6">
        <Link
          href="/world"
          className="flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1.5 pl-2 pr-3.5 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path d="M14 8H3M7 3.5 2.5 8 7 12.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Lobby
        </Link>
        {aside}
      </header>
      <main className="relative z-10 mx-auto max-w-3xl px-4 pb-16 pt-6 md:px-6 md:pt-10">
        <motion.h1
          initial={{ y: 20, opacity: 0, rotate: -4 }}
          animate={{ y: 0, opacity: 1, rotate: -2 }}
          transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.1 }}
          className="font-display text-[clamp(2.6rem,10vw,4.6rem)] font-[820] leading-[0.95] tracking-[-0.04em] text-cream [font-stretch:118%] [-webkit-text-stroke:0.05em_var(--ink)] [paint-order:stroke_fill] [text-shadow:0_0.07em_0_var(--ink)]"
        >
          {room.name}
        </motion.h1>
        <p className="mt-3 text-[16px] font-semibold text-ink/70">{room.does}</p>
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}

/** A room you stand inside: a 3D stage across the top with a speech bubble pinned to the judge,
    and the controls on paper cards underneath. */
export function StageShell({
  id,
  stage,
  bubble,
  aside,
  children,
}: {
  id: RoomId;
  stage: React.ReactNode;
  bubble: React.ReactNode; // rendered inside the pinned bubble slot (see StageBubble)
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  const room = roomById(id);
  return (
    <div className="relative min-h-[100svh] overflow-x-hidden text-ink" style={{ background: room.color }}>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-40"
        style={{ background: room.color }}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      />
      <div className="world-sky relative h-[50svh] min-h-[320px] overflow-hidden border-b-[3px] border-ink md:h-[58vh]">
        {stage}
        {bubble}
        <header className="absolute inset-x-0 top-0 z-10 mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pt-4 md:px-6">
          <Link
            href="/world"
            className="flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1.5 pl-2 pr-3.5 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M14 8H3M7 3.5 2.5 8 7 12.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Lobby
          </Link>
          <span className="flex items-center gap-2">
            {aside}
            <span className="rounded-full border-[2.5px] border-ink px-3 py-1 text-[14px] font-[800]" style={{ background: room.color }}>
              {room.name}
            </span>
          </span>
        </header>
      </div>
      <main className="relative z-10 mx-auto max-w-3xl px-4 pb-16 pt-6 md:px-6">{children}</main>
    </div>
  );
}

/** The judge's speech bubble. JudgeStage moves `slot` every frame to sit over the judge's head. */
export function StageBubble({ slot, children }: { slot: React.RefObject<HTMLDivElement | null>; children: React.ReactNode }) {
  return (
    <div ref={slot} className="pointer-events-none absolute left-0 top-0 z-[5] w-[min(86vw,440px)] opacity-0 will-change-transform">
      <div className="relative mb-4 rounded-[22px] border-[3px] border-ink bg-cream px-4 py-3 shadow-[0_5px_0_var(--ink)]">
        {children}
        <span className="absolute -bottom-[13px] left-1/2 h-6 w-6 -translate-x-1/2 rotate-45 border-b-[3px] border-r-[3px] border-ink bg-cream" />
      </div>
    </div>
  );
}
