"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { Anchors, RoomState, StationId } from "./BusinessRoom";

const BusinessRoom = dynamic(() => import("./BusinessRoom"), { ssr: false });

type Station = {
  id: StationId;
  word: string;
  color: string;
  who: string;
  line: string;
  facts: [string, string][];
};

const STATIONS: Station[] = [
  {
    id: "drill",
    word: "Drill",
    color: "#f7d774",
    who: "Your partner",
    line: "The BMA cluster exam, rebuilt as daily practice and full timed runs.",
    facts: [
      ["Questions", "100"],
      ["Business Law items", "5"],
      ["Team exam score", "Partner average"],
    ],
  },
  {
    id: "prep",
    word: "Prepare",
    color: "#a6dcc8",
    who: "You",
    line: "One case, five performance indicators, a clock that doesn't stop.",
    facts: [
      ["Prep time", "30:00"],
      ["Indicators", "5"],
      ["References allowed", "None"],
    ],
  },
  {
    id: "present",
    word: "Present",
    color: "#f5a9b8",
    who: "The judge",
    line: "Say it out loud to me. I score DECA's own evaluation form.",
    facts: [
      ["Presentation", "15:00"],
      ["Judge form", "100 pts"],
      ["Weight vs. exam", "2×"],
    ],
  },
];
const VERDICT = { word: "Verdict", color: "#c4bdf2", who: "The judge", line: "Walk into ICDC already knowing how the room feels." };
const WORDS = [...STATIONS, { ...VERDICT, id: "verdict" as const }];

const STICKER =
  "font-display font-[820] leading-[0.86] tracking-[-0.035em] [font-stretch:118%] [-webkit-text-stroke:0.045em_var(--ink)] [paint-order:stroke_fill] [text-shadow:0_0.06em_0_var(--ink)]";

/** Letters hop in one after another with a little spin, like stickers slapped down. */
function StickerWord({ word, color, active }: { word: string; color: string; active: boolean }) {
  return (
    <span aria-hidden={!active} className={`${STICKER} block whitespace-nowrap text-[clamp(3.6rem,13vw,11rem)]`} style={{ color }}>
      {word.split("").map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={false}
          animate={
            active
              ? { y: 0, scale: 1, rotate: i % 2 ? 3 : -3, opacity: 1 }
              : { y: 60, scale: 0.4, rotate: i % 2 ? 20 : -20, opacity: 0 }
          }
          transition={
            active
              ? { type: "spring", stiffness: 520, damping: 14, delay: 0.15 + i * 0.045 }
              : { duration: 0.18, delay: i * 0.015 }
          }
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

/** Speech bubble that types itself out, Messenger-style. */
function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restart the typewriter when the line changes
    setN(0);
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), 22);
    return () => clearInterval(id);
  }, [text]);
  return (
    <>
      <span>{text.slice(0, n)}</span>
      <span className="invisible">{text.slice(n)}</span>
    </>
  );
}

/** Title card, like a game's start screen. */
function TitleCard({ open, onEnter }: { open: boolean; onEnter: () => void }) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 900);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          exit={{ clipPath: "circle(0% at 50% 50%)" }}
          initial={{ clipPath: "circle(150% at 50% 50%)" }}
          transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          className="fixed inset-0 z-50 grid place-items-center bg-cream"
        >
          <div aria-hidden className="paper-grain pointer-events-none absolute inset-0" />
          <div className="relative flex flex-col items-center px-6 text-center">
            <motion.div
              initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
              animate={{ scale: 1, rotate: -3, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 12 }}
              className={`${STICKER} text-[clamp(4rem,16vw,9rem)] text-butter`}
            >
              Verdict
            </motion.div>
            <p className="mt-5 max-w-xs text-[16px] leading-snug text-ink/75">
              A practice room for DECA Business Law &amp; Ethics. Bring your partner.
            </p>
            <div className="mt-8 h-14">
                {loaded ? (
                  <motion.button
                    key="go"
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    onClick={onEnter}
                    className="rounded-full border-[3px] border-ink bg-coral px-8 py-3.5 text-[17px] font-[750] text-cream shadow-[0_5px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
                  >
                    Step inside
                  </motion.button>
                ) : (
                  <div key="load" className="flex gap-2 pt-4">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="h-3 w-3 rounded-full border-2 border-ink bg-butter"
                        animate={{ y: [0, -8, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }}
                      />
                    ))}
                  </div>
                )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Floating thumb-stick for phones: put a thumb down anywhere on the room and drag. */
function useStick(get: () => { x: number; y: number }, onUse: () => void) {
  const [stick, setStick] = useState<{ ox: number; oy: number; x: number; y: number } | null>(null);
  const id = useRef<number | null>(null);
  const end = (e: React.PointerEvent) => {
    if (id.current !== e.pointerId) return;
    id.current = null;
    get().x = 0;
    get().y = 0;
    setStick(null);
  };
  return {
    stick,
    handlers: {
      onPointerDown: (e: React.PointerEvent) => {
        if (e.pointerType === "mouse") return;
        id.current = e.pointerId;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        setStick({ ox: e.clientX, oy: e.clientY, x: 0, y: 0 });
      },
      onPointerMove: (e: React.PointerEvent) => {
        if (id.current !== e.pointerId || !stick) return;
        let dx = e.clientX - stick.ox;
        let dy = e.clientY - stick.oy;
        const len = Math.hypot(dx, dy);
        if (len > 44) {
          dx = (dx / len) * 44;
          dy = (dy / len) * 44;
        }
        get().x = dx / 44;
        get().y = -dy / 44;
        if (len > 8) onUse();
        setStick({ ...stick, x: dx, y: dy });
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}

export function PlayfulHero() {
  const state = useRef<RoomState>({
    pointer: { x: 0, y: 0 },
    intro: -1,
    entered: false,
    input: { x: 0, y: 0 },
    target: null,
    station: null,
    done: false,
  });
  const anchors = useRef<Anchors>({ bubble: null });
  const [title, setTitle] = useState(true);
  const [at, setAt] = useState<StationId | null>(null);
  const [visited, setVisited] = useState<StationId[]>([]);
  const [free, setFree] = useState(false); // tour finished or skipped: the page scrolls again
  const [moved, setMoved] = useState(false);
  const done = visited.length === STATIONS.length;

  const enter = useCallback(() => {
    state.current.entered = true;
    setTitle(false);
  }, []);

  const onStation = useCallback((id: StationId | null) => {
    setAt(id);
    if (id) setVisited((v) => (v.includes(id) ? v : [...v, id]));
  }, []);

  const walkTo = (id: StationId) => {
    state.current.target = id;
    setMoved(true);
  };

  useEffect(() => {
    state.current.done = done;
    if (done) {
      const t = setTimeout(() => setFree(true), 1200);
      return () => clearTimeout(t);
    }
  }, [done]);

  // the page stays put while you explore the room; it scrolls once you're done (or skip)
  useEffect(() => {
    const el = document.documentElement;
    if (!free) {
      el.style.overflow = "hidden";
      window.scrollTo(0, 0);
    } else el.style.overflow = "";
    return () => {
      el.style.overflow = "";
    };
  }, [free]);

  // pointer parallax + keyboard walking
  useEffect(() => {
    const keys = new Set<string>();
    const MOVE = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
    const sync = () => {
      const i = state.current.input;
      i.x = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
      i.y = (keys.has("w") || keys.has("arrowup") ? 1 : 0) - (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
      if (i.x || i.y) setMoved(true);
    };
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (!MOVE.includes(k)) return;
      const inRoom = window.scrollY < window.innerHeight * 0.5;
      if (!inRoom || !state.current.entered) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      keys.add(k);
      sync();
    };
    const up = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
      sync();
    };
    const onMove = (e: PointerEvent) => {
      state.current.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      state.current.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const { stick, handlers } = useStick(() => state.current.input, () => setMoved(true));

  const current = at ? STATIONS.find((s) => s.id === at)! : null;
  const speaking = current ?? (done ? VERDICT : null);
  const wordId = current ? current.id : done ? "verdict" : null;

  return (
    <section className="relative h-[100svh]">
      <TitleCard open={title} onEnter={enter} />

      <div className="world-sky absolute inset-0 overflow-hidden">
        <div className="absolute inset-0" {...handlers} style={{ touchAction: free ? "pan-y" : "none" }}>
          <BusinessRoom state={state} anchors={anchors} visited={visited} onStation={onStation} />
        </div>
        <div aria-hidden className="paper-grain pointer-events-none absolute inset-0" />

        {/* speech bubble over whoever is talking */}
        <div
          ref={(el) => {
            anchors.current.bubble = el;
          }}
          className="pointer-events-none absolute left-0 top-0 will-change-transform"
        >
          <AnimatePresence mode="wait">
            {!title && speaking && (
              <motion.div
                key={speaking.word}
                initial={{ scale: 0.4, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.12 } }}
                transition={{ type: "spring", stiffness: 500, damping: 26, delay: 0.25 }}
                className="absolute bottom-3 left-0 w-[min(68vw,290px)] origin-bottom-left -translate-x-6"
              >
                <div className="relative rounded-[20px] border-[2.5px] border-ink bg-cream px-4 py-3 text-[15px] font-medium leading-snug text-ink shadow-[0_4px_0_var(--ink)]">
                  <span className="mb-1 block text-[11px] font-bold text-ink/50">{speaking.who}</span>
                  <Typed text={speaking.line} />
                  <span className="absolute -bottom-[11px] left-5 h-5 w-5 rotate-45 border-b-[2.5px] border-r-[2.5px] border-ink bg-cream" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {stick && (
          <div className="pointer-events-none fixed z-20" style={{ left: stick.ox - 44, top: stick.oy - 44 }}>
            <div className="relative h-[88px] w-[88px] rounded-full border-[2.5px] border-ink/60 bg-cream/50">
              <div
                className="absolute left-1/2 top-1/2 h-10 w-10 rounded-full border-[2.5px] border-ink bg-cream"
                style={{ transform: `translate(calc(-50% + ${stick.x}px), calc(-50% + ${stick.y}px))` }}
              />
            </div>
          </div>
        )}

        {/* chrome */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 md:p-8">
          <header className="flex items-start justify-between gap-3">
            <Link href="/" className="pointer-events-auto -rotate-2 rounded-2xl border-[2.5px] border-ink bg-cream px-3.5 py-1.5 shadow-[0_3px_0_var(--ink)]">
              <span className="font-display text-[19px] font-[800] tracking-[-0.03em] text-ink [font-stretch:118%]">Verdict</span>
            </Link>
            {/* the three stations: a checklist you can also tap to walk there */}
            <nav aria-label="Stations" className="pointer-events-auto flex flex-wrap justify-end gap-1.5">
              {STATIONS.map((st) => {
                const seen = visited.includes(st.id);
                return (
                  <button
                    key={st.id}
                    onClick={() => walkTo(st.id)}
                    className={`flex items-center gap-1.5 rounded-full border-[2.5px] border-ink py-1 pl-1.5 pr-3 text-[12px] font-bold text-ink transition-all md:text-[13px] ${
                      at === st.id ? "-translate-y-0.5 shadow-[0_3px_0_var(--ink)]" : "bg-cream"
                    }`}
                    style={at === st.id ? { background: st.color } : undefined}
                  >
                    <span
                      className="grid h-5 w-5 place-items-center rounded-full border-2 border-ink text-[11px]"
                      style={{ background: seen ? st.color : "#fff" }}
                    >
                      {seen ? "✓" : ""}
                    </span>
                    {st.word}
                  </button>
                );
              })}
            </nav>
          </header>

          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h1 className="grid">
              <span className="sr-only">{wordId ? WORDS.find((w) => w.id === wordId)!.word : "Verdict, a DECA practice room"}</span>
              {WORDS.map((w) => (
                <span key={w.id} className="[grid-area:1/1] self-end">
                  <StickerWord word={w.word} color={w.color} active={!title && w.id === wordId} />
                </span>
              ))}
            </h1>

            <div className="pointer-events-auto w-full md:mb-3 md:w-80">
              <AnimatePresence mode="popLayout" initial={false}>
                {current ? (
                  <motion.dl
                    key={current.id}
                    initial={{ y: 30, opacity: 0, rotate: 3 }}
                    animate={{ y: 0, opacity: 1, rotate: -1.5 }}
                    exit={{ y: 30, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 20, delay: 0.2 }}
                    className="rounded-[22px] border-[2.5px] border-ink bg-cream px-4 py-2 shadow-[0_5px_0_var(--ink)]"
                  >
                    {current.facts.map(([k, val], i) => (
                      <div key={k} className={`flex items-baseline justify-between gap-4 py-2 ${i ? "border-t-2 border-dashed border-ink/15" : ""}`}>
                        <dt className="text-[14px] text-ink/70">{k}</dt>
                        <dd className="rounded-md px-1.5 text-[15px] font-[750] text-ink" style={{ background: current.color }}>
                          {val}
                        </dd>
                      </div>
                    ))}
                  </motion.dl>
                ) : done ? (
                  <motion.div
                    key="cta"
                    initial={{ y: 30, opacity: 0, rotate: 4 }}
                    animate={{ y: 0, opacity: 1, rotate: -1.5 }}
                    exit={{ y: 30, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 18 }}
                    className="rounded-[24px] border-[2.5px] border-ink bg-cream p-4 shadow-[0_5px_0_var(--ink)]"
                  >
                    <p className="px-1 text-[15px] leading-snug text-ink">
                      That&apos;s the whole room. Make your case-runner and walk into your first real practice.
                    </p>
                    <Link
                      href="/start"
                      className="mt-4 flex items-center justify-between rounded-full border-[2.5px] border-ink bg-coral py-2 pl-5 pr-2 text-cream shadow-[0_4px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
                    >
                      <span className="text-[16px] font-[750]">Start practicing</span>
                      <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-cream text-ink">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                          <path d="M1 7h11M8 3l4 4-4 4" stroke="currentColor" strokeWidth="2" />
                        </svg>
                      </span>
                    </Link>
                    <p className="mt-2.5 px-1 text-[12px] text-ink/55">Free while in beta. No card.</p>
                  </motion.div>
                ) : (
                  !title && (
                    <motion.div
                      key="guide"
                      initial={{ y: 30, opacity: 0, rotate: -3 }}
                      animate={{ y: 0, opacity: 1, rotate: 1 }}
                      exit={{ y: 30, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 380, damping: 20, delay: 0.6 }}
                      className="rounded-[22px] border-[2.5px] border-ink bg-cream p-4 shadow-[0_5px_0_var(--ink)]"
                    >
                      <div className="text-[15px] font-[800] text-ink">
                        {visited.length === 0 ? "Have a look around." : `${STATIONS.length - visited.length} to go.`}
                      </div>
                      <p className="mt-1 text-[14px] leading-snug text-ink/70">
                        <span className="hidden md:inline">Walk with WASD or the arrow keys </span>
                        <span className="md:hidden">Drag anywhere to walk </span>
                        to each glowing ring, or tap a station up top.
                      </p>
                      {!moved && (
                        <div className="mt-3 hidden gap-1 md:flex" aria-hidden>
                          {["W", "A", "S", "D"].map((k) => (
                            <motion.kbd
                              key={k}
                              animate={{ y: [0, -3, 0] }}
                              transition={{ duration: 1.2, repeat: Infinity, delay: "WASD".indexOf(k) * 0.12 }}
                              className="grid h-8 w-8 place-items-center rounded-lg border-[2.5px] border-ink bg-white text-[13px] font-[800] text-ink shadow-[0_2px_0_var(--ink)]"
                            >
                              {k}
                            </motion.kbd>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* bottom centre: skip while exploring, a scroll nudge once you're done */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <AnimatePresence mode="wait">
            {!title && !free && (
              <motion.button
                key="skip"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 2.5 } }}
                exit={{ opacity: 0 }}
                onClick={() => setFree(true)}
                className="pointer-events-auto hidden rounded-full px-3 py-1 text-[12px] font-bold text-ink/55 underline underline-offset-4 hover:text-ink md:block"
              >
                Skip the tour
              </motion.button>
            )}
            {free && !at && (
              <motion.button
                key="down"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: [0, 6, 0], transition: { y: { duration: 1.4, repeat: Infinity } } }}
                exit={{ opacity: 0 }}
                onClick={() => window.scrollTo({ top: window.innerHeight, behavior: "smooth" })}
                className="pointer-events-auto hidden rounded-full border-2 border-ink bg-cream px-3 py-1 text-[12px] font-bold text-ink md:block"
              >
                Scroll down when you&apos;re ready
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="absolute bottom-0 left-0 h-1.5 bg-ink transition-[width] duration-500" style={{ width: `${(visited.length / STATIONS.length) * 100}%` }} />
      </div>
    </section>
  );
}
