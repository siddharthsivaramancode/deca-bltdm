"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { roomById, type RoomId } from "@/lib/rooms";
import { partnerColorOf, useProfile } from "@/lib/profile";
import { Stick, useJoystick } from "../useJoystick";
import { LevelPicker } from "../LevelPicker";
import { TeamPill } from "../TeamPill";
import { AccountPill } from "../AccountPill";
import type { Reaction } from "./JudgeStage";
import { ViewButton } from "../world/view";
import { SPOTS, createWalk, type Variant, type WalkState } from "./RoomStage";

const RoomStage = dynamic(() => import("./RoomStage"), { ssr: false });

/** A walk-in room: the 3D room fills the screen, the host talks in a pinned bubble, and when you
    reach a spot the activity slides up from the bottom. */
export function WalkShell({
  room,
  variant,
  says,
  talking = false,
  reaction = null,
  buzzAt = 0,
  hint,
  onArrive,
  onLeave,
  summon,
  children,
}: {
  /** walk yourself to a spot (e.g. your partner started presenting); change `at` to call again */
  summon?: { spot: string; at: number };
  room: RoomId;
  variant: Variant;
  says: React.ReactNode;
  talking?: boolean;
  reaction?: Reaction;
  buzzAt?: number;
  hint: React.ReactNode; // shown while you're walking around
  onArrive?: (id: string) => void;
  onLeave?: () => void;
  children: (at: string, leave: () => void) => React.ReactNode;
}) {
  const r = roomById(room);
  const { profile } = useProfile();
  const walk = useRef<WalkState>(createWalk());
  const bubble = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<string | null>(null);
  const [moved, setMoved] = useState(false);
  const { stick, handlers } = useJoystick(
    () => walk.current.input,
    () => setMoved(true),
  );

  const arrive = useCallback(
    (id: string) => {
      setAt(id);
      onArrive?.(id);
    },
    [onArrive],
  );
  const leave = useCallback(() => {
    const s = walk.current;
    const spot = SPOTS[variant].find((p) => p.id === s.at);
    s.at = null;
    if (spot) s.target = { x: spot.stand[0], z: spot.stand[1] + 1.7 }; // step back from it
    setAt(null);
    onLeave?.();
  }, [variant, onLeave]);

  // WASD / arrows walk you around (only while you're not busy at a spot)
  useEffect(() => {
    const keys = new Set<string>();
    const MOVE = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
    const sync = () => {
      const i = walk.current.input;
      i.x = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
      i.y = (keys.has("w") || keys.has("arrowup") ? 1 : 0) - (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
      if (i.x || i.y) {
        walk.current.target = null;
        setMoved(true);
      }
    };
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea");
      if (walk.current.at || typing || !MOVE.includes(k)) return;
      e.preventDefault();
      keys.add(k);
      sync();
    };
    const up = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
      if (!walk.current.at) sync();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const goTo = (id: string) => {
    const spot = SPOTS[variant].find((p) => p.id === id);
    if (!spot || walk.current.at) return;
    walk.current.target = { x: spot.stand[0], z: spot.stand[1] };
    setMoved(true);
  };
  // called over (your partner started): step straight into place, no walk needed
  useEffect(() => {
    const spot = summon && SPOTS[variant].find((p) => p.id === summon.spot);
    const w = walk.current;
    if (!spot || w.at) return;
    w.x = spot.stand[0];
    w.z = spot.stand[1];
    w.yaw = spot.face;
    w.target = null;
    w.at = spot.id;
    w.armed = false;
    w.left = spot.id;
    arrive(spot.id);
  }, [summon, variant, arrive]);

  return (
    <div className="world-sky fixed inset-0 select-none overflow-hidden text-ink">
      <div className="absolute inset-0" {...(at ? {} : handlers)} style={{ touchAction: "none" }}>
        <RoomStage
          variant={variant}
          walk={walk}
          onArrive={arrive}
          talking={talking}
          reaction={reaction}
          buzzAt={buzzAt}
          color={profile?.color ?? "#f28b82"}
          partnerColor={partnerColorOf(profile?.color)}
          bubble={bubble}
        />
      </div>
      <div aria-hidden className="paper-grain pointer-events-none absolute inset-0" />
      {/* the room opens out of its door colour */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-40" style={{ background: r.color }} initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.5 }} />

      {/* the host's speech bubble, pinned over their head */}
      <div ref={bubble} className="pointer-events-none absolute left-0 top-0 z-[5] w-[min(88vw,440px)] opacity-0 transition-opacity duration-200 will-change-transform">
        <div className="relative mb-4 rounded-[22px] border-[3px] border-ink bg-cream px-4 py-3 shadow-[0_5px_0_var(--ink)]">
          {says}
          <span className="absolute -bottom-[13px] left-1/2 h-6 w-6 -translate-x-1/2 rotate-45 border-b-[3px] border-r-[3px] border-ink bg-cream" />
        </div>
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 p-4 md:p-6">
        <Link
          href="/world"
          className="pointer-events-auto flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1.5 pl-2 pr-3.5 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path d="M14 8H3M7 3.5 2.5 8 7 12.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Lobby
        </Link>
        <div className="flex items-center gap-2">
          {room === "trophy" && <AccountPill />}
          <TeamPill />
          <LevelPicker />
          <span className="rounded-full border-[2.5px] border-ink px-3 py-1 text-[14px] font-[800] shadow-[0_3px_0_var(--ink)]" style={{ background: r.color }}>
            {r.name}
          </span>
        </div>
      </header>

      <Stick stick={stick} />

      {/* bottom: a hint while walking, the activity once you're at a spot */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:p-6">
        {!at && (
          <div className="mx-auto mb-2 flex max-w-2xl justify-end">
            <ViewButton />
          </div>
        )}
        <AnimatePresence mode="popLayout" initial={false}>
          {at ? (
            <motion.div
              key={`at-${at}`}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="pointer-events-auto mx-auto max-h-[58svh] max-w-2xl overflow-y-auto rounded-[26px] border-[3px] border-ink bg-cream p-4 shadow-[0_6px_0_var(--ink)] md:p-5"
            >
              {children(at, leave)}
            </motion.div>
          ) : (
            <motion.div
              key="hint"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="pointer-events-auto mx-auto max-w-md rounded-[22px] border-[2.5px] border-ink bg-cream p-3.5 shadow-[0_5px_0_var(--ink)]"
            >
              {hint}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {SPOTS[variant].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => goTo(s.id)}
                    className="flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-white py-1 pl-1 pr-3 text-[13px] font-[750] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none"
                  >
                    <span className="h-5 w-5 rounded-full border-2 border-ink" style={{ background: s.color }} />
                    Walk to {s.label}
                  </button>
                ))}
              </div>
              {!moved && (
                <p className="mt-2 text-[12.5px] font-semibold text-ink/55">
                  <span className="hidden md:inline">WASD or arrow keys to walk, or click the floor.</span>
                  <span className="md:hidden">Drag anywhere to walk, or tap the floor.</span>
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
