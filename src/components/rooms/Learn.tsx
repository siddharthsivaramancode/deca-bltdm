"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PI_SAY } from "@/lib/data/pis";
import { coachFor } from "@/lib/data/piCoach";
import { BLTDM_PIS, PI_AREAS } from "@/lib/data/pisOfficial";
import { AREAS, VOCAB } from "@/lib/data/vocab";
import type { InstructionalAreaId } from "@/lib/types";
import { BTN } from "./RoomShell";
import { WalkShell } from "./WalkShell";
import { RoleCards } from "./RoleCards";
import { COMMON_ROLES, ROLE_GROUPS, type RoleGroup } from "@/lib/data/commonRoles";

type Card = { id: string; area: string; front: string; sub?: string; back: string[]; kind: "pi" | "word" };

// every indicator DECA can put on a BLTDM exam or case (2026-27 list, tiers 1 and 2)
const LEVEL_NAME: Record<string, string> = { PQ: "Prerequisite", CS: "Career sustaining", SP: "Specialist", MN: "Manager" };
const PI_CARDS: Card[] = BLTDM_PIS.map((p) => ({
  id: p.code,
  area: p.area,
  front: p.title,
  sub: `${p.code}${p.level ? ` · ${LEVEL_NAME[p.level]}` : ""}`,
  back: [...(PI_SAY[p.code] ?? coachFor(p.code).say), `Part of: ${p.element}`],
  kind: "pi",
}));
const WORD_CARDS: Card[] = VOCAB.map((v) => ({ id: v.term, area: v.area, front: v.term, back: [v.def], kind: "word" }));

/** Areas the official list has that the word wall doesn't (Customer Relations, HR…) get a soft colour of their own. */
const EXTRA: Record<string, string> = { CR: "#f9c9a8", HR: "#b9dff5", MK: "#f5b8d0", EN: "#cfe8a9", QM: "#d9cdf5", RM: "#f7d9a0", VM: "#bfe6dc" };
const areaInfo = (a: string) => AREAS[a as InstructionalAreaId] ?? { name: PI_AREAS[a] ?? a, color: EXTRA[a] ?? "#e9dcc8" };

type Deck = { id: string; name: string; cards: Card[] };
const piAreas = Object.keys(PI_AREAS).filter((a) => PI_CARDS.some((c) => c.area === a));
const wordAreas = Object.keys(AREAS).filter((a) => WORD_CARDS.some((c) => c.area === a)) as InstructionalAreaId[];

const DECKS: { group: string; decks: Deck[] }[] = [
  {
    group: "Performance indicators",
    decks: [
      { id: "pi-all", name: `All ${PI_CARDS.length} indicators`, cards: PI_CARDS },
      ...piAreas.map((a) => ({ id: `pi-${a}`, name: PI_AREAS[a], cards: PI_CARDS.filter((c) => c.area === a) })),
    ],
  },
  {
    group: "Vocab",
    decks: [
      { id: "w-all", name: "Every word", cards: WORD_CARDS },
      ...wordAreas.map((a) => ({ id: `w-${a}`, name: AREAS[a].name, cards: WORD_CARDS.filter((c) => c.area === a) })),
    ],
  },
];
const ALL = DECKS.flatMap((g) => g.decks);

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** Pick a deck, read the front, say your answer out loud, flip to check. */
export function Learn() {
  const [deckId, setDeckId] = useState("pi-all");
  const deck = ALL.find((d) => d.id === deckId)!;
  const [queue, setQueue] = useState<string[]>(() => deck.cards.map((c) => c.id));
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [reverse, setReverse] = useState(false); // vocab: show the definition first
  const [studying, setStudying] = useState(false);
  const [spot, setSpot] = useState<string | null>(null);
  const byId = useMemo(() => new Map(deck.cards.map((c) => [c.id, c])), [deck]);
  const card = queue.length ? byId.get(queue[0]) : undefined;

  const pick = (id: string) => {
    const d = ALL.find((x) => x.id === id)!;
    setStudying(true);
    setDeckId(id);
    setQueue(shuffle(d.cards.map((c) => c.id)));
    setFlipped(false);
    setKnown(0);
  };
  const answer = (got: boolean) => {
    setFlipped(false);
    setTimeout(() => {
      setQueue((q) => (got ? q.slice(1) : [...q.slice(1), q[0]]));
      if (got) setKnown((k) => k + 1);
    }, 150);
  };

  const showWordFirst = card?.kind === "word" && reverse;
  const front = card ? (showWordFirst ? card.back[0] : card.front) : "";
  const backLines = card ? (showWordFirst ? [card.front] : card.back) : [];
  const color = card ? areaInfo(card.area).color : "#fff6e9";

  const [roles, setRoles] = useState<RoleGroup | "All" | null>(null);
  const LINES: Record<string, string> = {
    none: "Cosy, right? The indicator board's on the left, the word wall's on the right, and the roles board is by the window. Go pick a deck.",
    roles: "Your judge is always \"the something\" of a company. These are the twelve you'll meet most. Learn what each one cares about.",
    pi: "Every indicator, with what to actually say to the judge on the back. Pick a pile.",
    words: "Every word on the BMA exam, sorted by area. Pick a pile and say each one out loud.",
  };
  return (
    <>
      <WalkShell
        room="nook"
        variant="nook"
        says={<p className="text-[16px] font-[750] leading-snug">{LINES[spot ?? "none"]}</p>}
        onArrive={setSpot}
        onLeave={() => setSpot(null)}
        hint={<p className="text-[15px] font-[800]">Walk to the indicator board, the word wall or the roles board to pick a deck.</p>}
      >
        {(at, leave) => {
          if (at === "roles")
            return (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[19px] font-[820]">The roles board</h2>
                  <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">
                    Step back
                  </button>
                </div>
                <p className="mt-1 text-[14px] text-ink/65">Front: who the judge is. Back: their priorities, the numbers they watch, the traps, and how to open.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(["All", ...ROLE_GROUPS] as const).map((g) => (
                    <button
                      key={g}
                      onClick={() => setRoles(g)}
                      className="flex items-center gap-2 rounded-2xl border-[2.5px] border-ink bg-white py-1.5 pl-1.5 pr-3 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
                    >
                      <span className="h-6 w-6 rounded-lg border-2 border-ink" style={{ background: g === "All" ? "#fff6e9" : COMMON_ROLES.find((r) => r.group === g)?.color }} />
                      {g === "All" ? "All 12 roles" : g} <span className="opacity-55 tabular-nums">{g === "All" ? COMMON_ROLES.length : COMMON_ROLES.filter((r) => r.group === g).length}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          const g = DECKS[at === "pi" ? 0 : 1];
          return (
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[19px] font-[820]">{at === "pi" ? "The indicator board" : "The word wall"}</h2>
                <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">
                  Step back
                </button>
              </div>
              <p className="mt-1 text-[14px] text-ink/65">{at === "pi" ? "Front: the indicator. Back: what to say to the judge." : "Front: the word. Back: what it means."}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {g.decks.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => pick(d.id)}
                    className="flex items-center gap-2 rounded-2xl border-[2.5px] border-ink bg-white py-1.5 pl-1.5 pr-3 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
                  >
                    <span className="h-6 w-6 rounded-lg border-2 border-ink" style={{ background: d.cards[0] && !d.id.endsWith("all") ? areaInfo(d.cards[0].area).color : "#fff6e9" }} />
                    {d.name} <span className="opacity-55 tabular-nums">{d.cards.length}</span>
                  </button>
                ))}
              </div>
              {at === "words" && (
                <label className="mt-3 flex items-center gap-2 text-[13.5px] font-[700]">
                  <input type="checkbox" checked={reverse} onChange={(e) => setReverse(e.target.checked)} className="h-4 w-4 accent-[#2b2440]" />
                  Show the definition first
                </label>
              )}
            </div>
          );
        }}
      </WalkShell>

      <RoleCards key={roles ?? "closed"} open={roles !== null} start={roles ?? "All"} onClose={() => setRoles(null)} />
      <AnimatePresence>
        {studying && (
          <motion.div
            className="fixed inset-0 z-50 overflow-y-auto bg-[#c4bdf2] px-4 pb-10 pt-4 text-ink md:px-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
          >
            <div className="mx-auto mb-6 flex max-w-md items-center justify-between gap-3">
              <button
                onClick={() => setStudying(false)}
                className="flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1.5 pl-2 pr-3.5 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)]"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M14 8H3M7 3.5 2.5 8 7 12.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Back to the nook
              </button>
              <span className="rounded-full border-[2.5px] border-ink bg-cream px-3 py-1 text-[13px] font-[800] tabular-nums">
                {deck.name}: {known} / {deck.cards.length}
              </span>
            </div>
      {card ? (
        <div className="mx-auto max-w-md">
          <div className="relative h-[min(58vh,380px)] [perspective:1200px]">
            {queue.length > 1 && <div className="absolute inset-0 translate-y-3 rotate-2 rounded-[26px] border-[3px] border-ink bg-cream/70" />}
            <AnimatePresence mode="popLayout">
              <motion.button
                key={`${deckId}-${card.id}`}
                onClick={() => setFlipped(!flipped)}
                initial={{ y: 40, opacity: 0, rotate: -4 }}
                animate={{ y: 0, opacity: 1, rotate: 0, rotateY: flipped ? 180 : 0 }}
                exit={{ x: 120, opacity: 0, rotate: 10 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="absolute inset-0 rounded-[26px] [transform-style:preserve-3d]"
                aria-label={flipped ? "Show the front" : "Flip the card"}
              >
                <span className="absolute inset-0 flex flex-col items-center justify-center rounded-[26px] border-[3px] border-ink bg-cream p-6 text-center shadow-[0_6px_0_var(--ink)] [backface-visibility:hidden]">
                  <span className="rounded-full border-2 border-ink px-2.5 py-0.5 text-[12px] font-bold" style={{ background: color }}>
                    {areaInfo(card.area).name}
                  </span>
                  <span
                    className={`mt-4 font-[820] leading-tight tracking-[-0.02em] ${
                      card.kind === "word" && !showWordFirst ? "font-display text-[clamp(2rem,9vw,2.9rem)]" : "text-[clamp(1.25rem,5.2vw,1.6rem)]"
                    }`}
                  >
                    {front}
                  </span>
                  {card.sub && <span className="mt-2 text-[12.5px] font-bold text-ink/40">{card.sub}</span>}
                  <span className="mt-4 text-[13.5px] font-semibold text-ink/50">
                    {card.kind === "pi" ? "What would you tell the judge? Say it, then tap to flip." : showWordFirst ? "Which word is this? Tap to flip." : "What does it mean? Tap to flip."}
                  </span>
                </span>
                <span
                  className="absolute inset-0 flex flex-col justify-center rounded-[26px] border-[3px] border-ink p-6 text-left shadow-[0_6px_0_var(--ink)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
                  style={{ background: color }}
                >
                  <span className="text-[13px] font-bold text-ink/60">{card.kind === "pi" ? "Say this to the judge" : showWordFirst ? "The word" : card.front}</span>
                  {card.kind === "pi" ? (
                    <ul className="mt-3 space-y-2.5">
                      {backLines.map((l) => (
                        <li key={l} className="flex gap-2.5 text-[15.5px] font-[650] leading-snug">
                          <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full border-2 border-ink bg-cream" />
                          {l}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="mt-3 text-[clamp(1.2rem,5vw,1.55rem)] font-[780] leading-snug">{backLines[0]}</span>
                  )}
                </span>
              </motion.button>
            </AnimatePresence>
          </div>
          <div className="mt-8 flex gap-3">
            <button onClick={() => answer(false)} className={`${BTN} flex-1 bg-white`}>
              Again later
            </button>
            <button onClick={() => answer(true)} className={`${BTN} flex-1 bg-coral text-cream`}>
              Got it
            </button>
          </div>
          {card.kind === "word" && (
            <button onClick={() => setReverse(!reverse)} className="mx-auto mt-4 block text-[13px] font-bold text-ink/60 underline underline-offset-4">
              {reverse ? "Show the word first" : "Show the definition first"}
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-[26px] border-[3px] border-ink bg-cream p-8 text-center shadow-[0_6px_0_var(--ink)]">
          <div className="font-display text-[40px] font-[820] leading-tight">All {deck.cards.length} known.</div>
          <button onClick={() => pick(deckId)} className={`${BTN} mt-5 bg-butter`}>
            Shuffle them back in
          </button>
        </div>
      )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
