"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { LevelPicker } from "../LevelPicker";
import { TeamPill } from "../TeamPill";
import { usePartnerPlace, useTeam } from "@/lib/team";
import { AccountPill } from "@/components/AccountPill";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ROOMS, roomById, type RoomId } from "@/lib/rooms";
import { partnerColorOf, useProfile } from "@/lib/profile";
import { useJoystick } from "../useJoystick";
import { XPHud } from "./XPHud";
import { Emotes } from "./Emotes";
import { ViewButton } from "./view";
import { Docket } from "../Docket";
import { createLobbyState, type LobbyLabels, type LobbyState } from "./Lobby";

const Lobby = dynamic(() => import("./Lobby"), { ssr: false });

export const LAST_ROOM = "verdict.lastRoom";

export function World() {
  const router = useRouter();
  const { profile, ready } = useProfile();
  const state = useRef<LobbyState>(createLobbyState());
  const labels = useRef<LobbyLabels>({ doors: [], me: null, partner: null });
  const [near, setNear] = useState<RoomId | null>(null);
  const [entering, setEntering] = useState<RoomId | null>(null);
  const [walkingTo, setWalkingTo] = useState<RoomId | null>(null);
  const [hintGone, setHintGone] = useState(false);
  const [back, setBack] = useState<RoomId | null>(null);
  const { stick, handlers } = useJoystick(() => state.current.input, () => {
    setHintGone(true);
    setWalkingTo(null);
  });

  // leaving the lobby: clear the door animation so it's never still covering the screen on return
  useLayoutEffect(
    () => () => {
      setEntering(null);
      setWalkingTo(null);
      setNear(null);
    },
    [],
  );

  // come back out of the room you just left
  useEffect(() => {
    const id = sessionStorage.getItem(LAST_ROOM) as RoomId | null;
    const room = id && ROOMS.find((r) => r.id === id);
    if (room) {
      state.current = createLobbyState({ x: room.x, z: -2.9, yaw: 0 });
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from session storage
      setBack(room.id);
      setHintGone(true);
    }
  }, []);

  useEffect(() => {
    if (ready && !profile) router.replace("/start");
  }, [ready, profile, router]);

  const walkTo = useCallback((id: RoomId) => {
    state.current.target = id;
    setWalkingTo(id);
    setHintGone(true);
  }, []);

  useEffect(() => {
    const keys = new Set<string>();
    const MOVE = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
    const sync = () => {
      const i = state.current.input;
      i.x = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
      i.y = (keys.has("w") || keys.has("arrowup") ? 1 : 0) - (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
      if (i.x || i.y) {
        setHintGone(true);
        setWalkingTo(null);
      }
    };
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (MOVE.includes(k)) {
        e.preventDefault();
        keys.add(k);
        sync();
      } else if ((k === "enter" || k === "e") && state.current.near) walkTo(state.current.near);
    };
    const up = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
      sync();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [walkTo]);

  const onEnter = useCallback(
    (id: RoomId) => {
      setEntering(id);
      sessionStorage.setItem(LAST_ROOM, id);
      setTimeout(() => router.push(roomById(id).href), 950);
    },
    [router],
  );
  const onNear = useCallback((id: RoomId | null) => setNear(id), []);

  const { partner: teamMate } = useTeam();
  const place = usePartnerPlace();
  const partnerColor = useMemo(() => {
    // their own colour when they're online, unless it's the same as yours
    if (teamMate?.color && teamMate.color !== profile?.color) return teamMate.color;
    return partnerColorOf(profile?.color);
  }, [profile, teamMate?.color]);
  const partnerName = teamMate?.name || profile?.partner || "Your partner";

  // say when your partner walks into a room, or comes back out
  const [toast, setToast] = useState<string | null>(null);
  const lastPlace = useRef<string | null>(null);
  useEffect(() => {
    const prev = lastPlace.current;
    lastPlace.current = place;
    if (!prev || !place || prev === place) return;
    const msg = place === "lobby" ? `${partnerName} is back in the lobby` : `${partnerName} went into the ${roomById(place as RoomId)?.name ?? "next room"}`;
    setToast(msg);
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [place, partnerName]);
  const dot = (id: RoomId) =>
    place === id ? (
      <span aria-label={`${partnerName} is here`} title={`${partnerName} is here`} className="ml-0.5 inline-block h-3 w-3 shrink-0 rounded-full border-2 border-ink" style={{ background: partnerColor }} />
    ) : null;

  const nearRoom = near ? roomById(near) : null;
  const enteringRoom = entering ? roomById(entering) : null;
  const backRoom = back ? roomById(back) : null;

  return (
    <div className="world-sky fixed inset-0 select-none overflow-hidden">
      <div className="absolute inset-0" {...handlers}>
        {profile && (
          <Lobby state={state} labels={labels} color={profile.color} partnerColor={partnerColor} onEnter={onEnter} onNear={onNear} />
        )}
      </div>
      <div aria-hidden className="paper-grain pointer-events-none absolute inset-0" />

      {/* labels that ride on the 3D */}
      <div className="pointer-events-none absolute inset-0">
        {ROOMS.map((r, i) => (
          <div
            key={r.id}
            ref={(el) => {
              labels.current.doors[i] = el;
            }}
            className="absolute left-0 top-0 will-change-transform"
            style={{ opacity: 0 }}
          >
            <button
              onClick={() => walkTo(r.id)}
              className={`pointer-events-auto whitespace-nowrap rounded-full border-[2.5px] border-ink px-3 py-1 text-[13px] font-[750] text-ink shadow-[0_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none ${
                near === r.id ? "scale-110" : ""
              }`}
              style={{ background: near === r.id ? r.color : "var(--cream)" }}
            >
              {r.name}
              {dot(r.id)}
            </button>
          </div>
        ))}
        {profile && (
          <>
            <div ref={(el) => void (labels.current.me = el)} className="absolute left-0 top-0" style={{ opacity: 0 }}>
              <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-cream">{profile.name}</span>
            </div>
            <div ref={(el) => void (labels.current.partner = el)} className="absolute left-0 top-0" style={{ opacity: 0 }}>
              <span className="rounded-full border-2 border-ink bg-cream px-2 py-0.5 text-[11px] font-bold text-ink">
                {partnerName}
              </span>
            </div>
          </>
        )}
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 md:p-6">
        <Link href="/" className="pointer-events-auto -rotate-2 rounded-2xl border-[2.5px] border-ink bg-cream px-3.5 py-1.5 shadow-[0_3px_0_var(--ink)]">
          <span className="font-display text-[19px] font-[800] tracking-[-0.03em] text-ink [font-stretch:118%]">Verdict</span>
        </Link>
        {profile && (
          <div className="flex flex-col items-end gap-2">
          <Link
            href="/start"
            className="pointer-events-auto flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1 pl-1 pr-3.5 text-[13px] font-bold text-ink shadow-[0_3px_0_var(--ink)]"
          >
            <span className="flex -space-x-1.5">
              <span className="h-6 w-6 rounded-full border-2 border-ink" style={{ background: profile.color }} />
              <span className="h-6 w-6 rounded-full border-2 border-ink" style={{ background: partnerColor }} />
            </span>
            <span className="max-w-[9rem] truncate">
              {profile.name} &amp; {profile.partner || "partner"}
            </span>
          </Link>
          <div className="relative flex flex-col items-end gap-2">
            <XPHud />
            <Docket />
          </div>
          <TeamPill />
          <AccountPill />
          <LevelPicker />
          </div>
        )}
      </header>

      {/* greeting / hint as a speech bubble */}
      <AnimatePresence>
        {!hintGone && !entering && profile && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: 0.9, type: "spring", stiffness: 400, damping: 22 } }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none absolute left-1/2 top-20 w-[min(88vw,360px)] -translate-x-1/2 rounded-[20px] border-[2.5px] border-ink bg-cream px-4 py-3 text-ink shadow-[0_4px_0_var(--ink)] md:top-24"
          >
            <div className="text-[15px] font-[750]">Welcome in, {profile.name}.</div>
            <div className="mt-1 text-[14px] leading-snug text-ink/70">
              <span className="hidden md:inline">Walk with WASD or the arrow keys, or click a door sign. </span>
              <span className="md:hidden">Drag anywhere to walk, or tap a door sign. </span>
              Walk through a door to go in.
            </div>
          </motion.div>
        )}
        {backRoom && !entering && (
          <motion.div
            key="back"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onAnimationComplete={() => setTimeout(() => setBack(null), 2600)}
            className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 rounded-full border-[2.5px] border-ink bg-cream px-4 py-2 text-[14px] font-[750] text-ink shadow-[0_3px_0_var(--ink)] md:top-24"
          >
            Back from the {backRoom.name}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            role="status"
            className="pointer-events-none absolute left-1/2 top-[4.5rem] -translate-x-1/2 whitespace-nowrap rounded-full border-[2.5px] border-ink bg-cream px-4 py-2 text-[14px] font-[750] text-ink shadow-[0_3px_0_var(--ink)] md:top-[5.5rem]"
          >
            <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full border-2 border-ink align-middle" style={{ background: partnerColor }} />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {profile && !entering && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[5.25rem] flex flex-wrap justify-center gap-1.5 px-3 md:bottom-24">
          <ViewButton />
          <Emotes myName={profile.name} partnerName={partnerName} myColor={profile.color} partnerColor={partnerColor} />
        </div>
      )}

      {stick && (
        <div className="pointer-events-none fixed" style={{ left: stick.ox - 44, top: stick.oy - 44 }}>
          <div className="relative h-[88px] w-[88px] rounded-full border-[2.5px] border-ink/60 bg-cream/50">
            <div
              className="absolute left-1/2 top-1/2 h-10 w-10 rounded-full border-[2.5px] border-ink bg-cream"
              style={{ transform: `translate(calc(-50% + ${stick.x}px), calc(-50% + ${stick.y}px))` }}
            />
          </div>
        </div>
      )}

      {/* bottom: the door you're next to, or every room */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:p-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {nearRoom && !entering ? (
            <motion.div
              key={nearRoom.id}
              initial={{ y: 40, opacity: 0, rotate: 2 }}
              animate={{ y: 0, opacity: 1, rotate: -0.6 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              className="pointer-events-auto mx-auto flex max-w-md items-center gap-3 rounded-[22px] border-[2.5px] border-ink bg-cream p-2.5 pl-3 shadow-[0_5px_0_var(--ink)]"
            >
              <span className="h-11 w-11 shrink-0 rounded-[14px] border-[2.5px] border-ink" style={{ background: nearRoom.color }} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[16px] font-[800] leading-tight text-ink">
                  {nearRoom.name}
                  {dot(nearRoom.id)}
                  {place === nearRoom.id && <span className="text-[12px] font-bold text-ink/55">{partnerName} is in here</span>}
                </div>
                <div className="truncate text-[13px] text-ink/65">{nearRoom.does}</div>
              </div>
              <button
                onClick={() => walkTo(nearRoom.id)}
                className="shrink-0 rounded-full border-[2.5px] border-ink bg-coral px-4 py-2 text-[14px] font-[750] text-cream shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none"
              >
                Go in
              </button>
            </motion.div>
          ) : !entering ? (
            <motion.nav
              key="rooms"
              aria-label="Rooms"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="pointer-events-auto -mx-3 flex gap-2 overflow-x-auto px-3 pb-2 pt-1 [scrollbar-width:none] md:mx-auto md:max-w-fit"
            >
              {ROOMS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => walkTo(r.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-full border-[2.5px] border-ink py-1.5 pl-1.5 pr-3.5 text-[13px] font-[750] transition-transform active:translate-y-0.5 ${
                    walkingTo === r.id ? "bg-ink text-cream" : "bg-cream text-ink shadow-[0_3px_0_var(--ink)]"
                  }`}
                >
                  <span className="h-5 w-5 rounded-full border-2 border-ink" style={{ background: r.color }} />
                  {walkingTo === r.id ? `Walking to the ${r.name}` : r.name}
                  {dot(r.id)}
                </button>
              ))}
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </div>

      {/* through the door: the room's colour opens like an iris */}
      <AnimatePresence>
        {enteringRoom && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center"
            style={{ background: enteringRoom.color }}
            initial={{ clipPath: "circle(0% at 50% 45%)" }}
            animate={{ clipPath: "circle(150% at 50% 45%)" }}
            transition={{ duration: 0.75, ease: [0.65, 0, 0.35, 1] }}
          >
            <motion.div
              initial={{ y: 24, opacity: 0, rotate: -4 }}
              animate={{ y: 0, opacity: 1, rotate: -2 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 14 }}
              className="px-6 text-center"
            >
              <div className="font-display text-[clamp(2.8rem,10vw,6.5rem)] font-[820] leading-none tracking-[-0.04em] text-cream [font-stretch:118%] [-webkit-text-stroke:0.05em_var(--ink)] [paint-order:stroke_fill] [text-shadow:0_0.07em_0_var(--ink)]">
                {enteringRoom.name}
              </div>
              <div className="mt-4 text-[16px] font-semibold text-ink/75">{enteringRoom.does}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
