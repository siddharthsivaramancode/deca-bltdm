"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { AREAS, VOCAB, type Term } from "@/lib/data/vocab";
import type { InstructionalAreaId } from "@/lib/types";
import { buzzHaptic, sfx } from "@/lib/sfx";
import { XP, award, trackDocket } from "@/lib/xp";
import { partnerIn, send, useNames, usePairSeat, useTeamEvent } from "@/lib/team";
import { useProfile } from "@/lib/profile";
import { BTN } from "./RoomShell";
import type { Reaction } from "./JudgeStage";

/* The buzzer game show. Two to three contestants race on the same definition: your partner (on
   their own device) or one or two bots. First buzz locks the others out. Right answer scores, a
   wrong one hands everyone else a steal. The host device (seat a) keeps the clock and the shared
   seed that decides the question order, so both devices see the same match. */

export const ROUND = 10;
const WORD_MS = 260;
const LATE_MS = 2600;
const ANSWER_MS = 6000;
const REVEAL_MS = 2100;
const BEST = "verdict.buzz.best";
const KEYS = ["1", "2", "3", "4"];
export const ASKS = ["Hey, what's this?", "Quick one. What's the word?", "Name this one:", "Buzz if you know it:", "What am I describing?"];

type AreaPick = InstructionalAreaId | "mix";
type Phase = "intro" | "read" | "answer" | "reveal" | "done";
export type Q = { term: Term; options: string[]; ask: string };

/* ---------- questions (same sources as before, now dealt from a shared seed) ---------- */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(a: T[], r: () => number) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function deal(area: AreaPick, seed: number): Q[] {
  const r = rng(seed);
  const pool = area === "mix" ? VOCAB : VOCAB.filter((t) => t.area === area);
  return shuffle(pool, r)
    .slice(0, ROUND)
    .map((term, i) => {
      // wrong answers come from the same area, the words people actually mix up
      const same = VOCAB.filter((t) => t.area === term.area && t !== term);
      const twins = shuffle(same.length >= 3 ? same : VOCAB.filter((t) => t !== term), r).slice(0, 3);
      return { term, options: shuffle([term, ...twins], r).map((t) => t.term), ask: ASKS[i % ASKS.length] };
    });
}

export const DECKS: { id: AreaPick; name: string }[] = [
  { id: "mix", name: "Everything mixed" },
  ...(Object.keys(AREAS) as InstructionalAreaId[])
    .filter((a) => VOCAB.filter((t) => t.area === a).length >= 6)
    .map((a) => ({ id: a, name: AREAS[a].name })),
];

/* ---------- contestants ---------- */

// lo/hi: how far into the definition they buzz; skip: how often they just sit one out; acc: how often they're right
const BOTS: Record<string, { name: string; color: string; lo: number; hi: number; skip: number; acc: number }> = {
  bot1: { name: "Pip", color: "var(--mint)", lo: 0.3, hi: 0.8, skip: 0.12, acc: 0.55 },
  bot2: { name: "Bolt", color: "var(--coral)", lo: 0.6, hi: 1.05, skip: 0.18, acc: 0.85 },
};
const SEAT_COLOR: Record<string, string> = { a: "var(--butter)", b: "var(--lilac)" };

export interface Player {
  id: string;
  name: string;
  color: string;
  bot: boolean;
  me: boolean;
}

/* ---------- the match, as a small event machine both devices run ---------- */

type Ev =
  | { t: "start"; seed: number; area: AreaPick; ids: string[] }
  | { t: "q"; i: number }
  | { t: "try"; i: number; id: string; early: number }
  | { t: "lock"; i: number; id: string; early: number }
  | { t: "res"; i: number; id: string; ok: boolean; pts: number; k: number }
  | { t: "none"; i: number }
  | { t: "done" }
  | { t: "reset" };

interface S {
  phase: Phase;
  ids: string[];
  deck: Q[];
  i: number;
  locked: string[];
  by: string | null;
  early: number;
  picked: number | null;
  scores: Record<string, number>;
  got: Record<string, number>;
  wins: (string | null)[];
  last: { id: string | null; ok: boolean; pts: number } | null;
  flash: { id: string; n: number } | null;
  run: number;
}
const S0: S = { phase: "intro", ids: [], deck: [], i: 0, locked: [], by: null, early: 0, picked: null, scores: {}, got: {}, wins: [], last: null, flash: null, run: 0 };

function reduce(s: S, e: Ev): S {
  switch (e.t) {
    case "start":
      return {
        ...S0,
        phase: "read",
        ids: e.ids,
        deck: deal(e.area, e.seed),
        scores: Object.fromEntries(e.ids.map((id) => [id, 0])),
        got: Object.fromEntries(e.ids.map((id) => [id, 0])),
        run: s.run + 1,
      };
    case "q":
      return { ...s, phase: "read", i: e.i, locked: [], by: null, picked: null, last: null, early: 0 };
    case "lock":
      if (s.phase !== "read" || e.i !== s.i || s.by || s.locked.includes(e.id)) return s;
      return { ...s, phase: "answer", by: e.id, early: e.early, flash: { id: e.id, n: (s.flash?.n ?? 0) + 1 } };
    case "res": {
      if (s.phase !== "answer" || e.i !== s.i || s.by !== e.id) return s;
      const scores = { ...s.scores, [e.id]: (s.scores[e.id] ?? 0) + e.pts };
      const last = { id: e.id, ok: e.ok, pts: e.pts };
      if (e.ok) {
        const wins = [...s.wins];
        wins[s.i] = e.id;
        return { ...s, phase: "reveal", scores, got: { ...s.got, [e.id]: (s.got[e.id] ?? 0) + 1 }, wins, last, picked: e.k, by: null };
      }
      const locked = [...s.locked, e.id];
      if (locked.length >= s.ids.length) {
        const wins = [...s.wins];
        wins[s.i] = null;
        return { ...s, phase: "reveal", scores, locked, wins, last, picked: e.k, by: null };
      }
      return { ...s, phase: "read", scores, locked, last, picked: null, by: null };
    }
    case "none": {
      if (s.phase !== "read" || e.i !== s.i) return s;
      const wins = [...s.wins];
      wins[s.i] = null;
      return { ...s, phase: "reveal", wins, last: { id: null, ok: false, pts: 0 } };
    }
    case "done":
      return { ...s, phase: "done" };
    case "reset":
      return { ...S0, run: s.run };
    default:
      return s;
  }
}

const points = (ok: boolean, early: number, steal: boolean) => (ok ? (steal ? 75 : 100 + Math.round(50 * early)) : steal ? -25 : early > 0 ? -50 : 0);

export function useBuzzerMatch() {
  const names = useNames();
  const { profile } = useProfile();
  const pairSeat = usePairSeat();
  const paired = pairSeat !== null;
  const meId: string = pairSeat ?? "a";
  const isHost = !paired || pairSeat === "a";

  const [s, dispatch] = useReducer(reduce, S0);
  const [area, setArea] = useState<AreaPick>("mix");
  const [bots, setBots] = useState(2);
  const [w, setW] = useState(0);
  const [best, setBest] = useState(0);
  const [tried, setTried] = useState("");
  const [buzzAt, setBuzzAt] = useState(0);
  const [reaction, setReaction] = useState<Reaction>(null);
  const [summon, setSummon] = useState<{ spot: string; at: number } | undefined>();

  const sRef = useRef(s);
  const wRef = useRef(0);
  const live = useRef({ paired, meId, isHost });
  useEffect(() => {
    sRef.current = s;
    wRef.current = w;
    live.current = { paired, meId, isHost };
  });

  const cur = s.deck[Math.min(s.i, Math.max(0, s.deck.length - 1))];
  const words = useMemo(() => (cur ? cur.term.def.split(" ") : []), [cur]);
  const shown = Math.min(w, words.length);

  const players: Player[] = useMemo(
    () =>
      s.ids.map((id) => {
        const bot = BOTS[id];
        if (bot) return { id, name: bot.name, color: bot.color, bot: true, me: false };
        const mine = id === meId;
        const nm = paired ? names[id as "a" | "b"] : id === "a" ? profile?.name || "You" : names.b;
        return { id, name: nm, color: SEAT_COLOR[id] ?? "var(--cream)", bot: false, me: mine };
      }),
    [s.ids, meId, paired, names, profile?.name],
  );

  /* one place every event goes through: sounds, local state, and telling the partner */
  const emit = useCallback((ev: Ev, remote = false) => {
    const L = live.current;
    if (!remote && L.paired && ev.t !== "reset") send("bz", ev);
    if (ev.t === "start" || ev.t === "q") setW(0);
    else if (ev.t === "lock") {
      setBuzzAt(performance.now());
      if (!(remote && !L.isHost && ev.id === L.meId)) sfx("buzz"); // a guest already heard their own buzz
      if (ev.id === L.meId) buzzHaptic(20);
    } else if (ev.t === "res") {
      sfx(ev.ok ? "correct" : "wrong");
      setReaction({ kind: ev.ok ? "yes" : "no", at: performance.now() });
      if (!ev.ok) setW(1e3); // a steal: the whole definition is up
    } else if (ev.t === "done") sfx("cheer");
    dispatch(ev);
  }, []);

  useTeamEvent<Ev>("bz", (ev) => {
    if (ev.t === "try") {
      const st = sRef.current;
      if (live.current.isHost && st.phase === "read" && ev.i === st.i && !st.by && !st.locked.includes(ev.id)) emit({ t: "lock", i: ev.i, id: ev.id, early: ev.early });
      return;
    }
    if (ev.t === "start") setSummon({ spot: "podium", at: Date.now() });
    emit(ev, true);
  });

  const start = useCallback(() => {
    if (!live.current.isHost) return;
    const L = live.current;
    const ids = L.paired ? ["a", "b"] : ["a", ...["bot1", "bot2"].slice(0, bots)];
    emit({ t: "start", seed: Math.floor(Math.random() * 2147483647), area, ids });
  }, [area, bots, emit]);

  const buzz = useCallback(() => {
    const st = sRef.current;
    const L = live.current;
    if (st.phase !== "read" || st.by || st.locked.includes(L.meId)) return;
    const len = st.deck[st.i]?.term.def.split(" ").length ?? 1;
    const early = st.locked.length ? 0 : Math.max(0, (len - Math.min(wRef.current, len)) / len);
    if (L.isHost) emit({ t: "lock", i: st.i, id: L.meId, early });
    else {
      setTried(`${st.i}.${st.locked.length}`);
      sfx("buzz");
      buzzHaptic(20);
      send("bz", { t: "try", i: st.i, id: L.meId, early } satisfies Ev);
    }
  }, [emit]);

  const choose = useCallback(
    (k: number) => {
      const st = sRef.current;
      const L = live.current;
      if (st.phase !== "answer" || st.by !== L.meId) return;
      const q = st.deck[st.i];
      const ok = k >= 0 && q.options[k] === q.term.term;
      emit({ t: "res", i: st.i, id: L.meId, ok, pts: points(ok, st.early, st.locked.length > 0), k });
    },
    [emit],
  );

  const leave = useCallback(() => dispatch({ t: "reset" }), []);

  /* the judge reads one word at a time */
  useEffect(() => {
    if (s.phase !== "read" || !cur || w >= words.length) return;
    const t = setTimeout(() => setW(w + 1), w === 0 ? 900 : WORD_MS);
    return () => clearTimeout(t);
  }, [s.phase, w, words.length, cur]);

  /* host clock: nobody buzzed in time */
  useEffect(() => {
    if (!isHost || s.phase !== "read" || !cur || w < words.length) return;
    const i = s.i;
    const t = setTimeout(() => emit({ t: "none", i }), LATE_MS);
    return () => clearTimeout(t);
  }, [isHost, s.phase, s.i, s.locked.length, cur, w, words.length, emit]);

  /* host clock: next question or finish */
  useEffect(() => {
    if (!isHost || s.phase !== "reveal") return;
    const t = setTimeout(() => emit(s.i + 1 >= s.deck.length ? { t: "done" } : { t: "q", i: s.i + 1 }), REVEAL_MS);
    return () => clearTimeout(t);
  }, [isHost, s.phase, s.i, s.deck.length, emit]);

  /* bots decide when to buzz (only when you play alone) */
  useEffect(() => {
    if (paired || !isHost || s.phase !== "read" || s.by || !cur) return;
    const steal = s.locked.length > 0;
    const span = words.length * WORD_MS;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (const id of s.ids) {
      const b = BOTS[id];
      if (!b || s.locked.includes(id)) continue;
      if (!steal && Math.random() < b.skip) continue;
      const frac = b.lo + Math.random() * (b.hi - b.lo);
      const delay = steal ? 700 + Math.random() * 1300 : 900 + frac * span;
      const early = steal ? 0 : Math.max(0, 1 - frac);
      const i = s.i;
      timers.push(setTimeout(() => emit({ t: "lock", i, id, early }), delay));
    }
    return () => timers.forEach(clearTimeout);
  }, [paired, isHost, s.phase, s.by, s.i, s.ids, s.locked, cur, words.length, emit]);

  /* a bot that buzzed thinks, then answers */
  useEffect(() => {
    if (s.phase !== "answer" || !s.by || !cur) return;
    const b = BOTS[s.by];
    if (!b || !isHost) return;
    const id = s.by;
    const i = s.i;
    const ok = Math.random() < b.acc;
    const right = cur.options.indexOf(cur.term.term);
    const wrong = [0, 1, 2, 3].filter((k) => k !== right);
    const k = ok ? right : wrong[Math.floor(Math.random() * wrong.length)];
    const pts = points(ok, s.early, s.locked.length > 0);
    const t = setTimeout(() => emit({ t: "res", i, id, ok, pts, k }), 1100 + Math.random() * 1500);
    return () => clearTimeout(t);
  }, [s.phase, s.by, s.i, s.early, s.locked.length, cur, isHost, emit]);

  /* your own answer clock, with a tick for the last three seconds */
  useEffect(() => {
    if (s.phase !== "answer" || s.by !== meId) return;
    const t = setTimeout(() => choose(-1), ANSWER_MS);
    const ticks = [3, 2, 1].map((n) => setTimeout(() => sfx("tick"), ANSWER_MS - n * 1000));
    return () => {
      clearTimeout(t);
      ticks.forEach(clearTimeout);
    };
  }, [s.phase, s.by, s.i, meId, choose]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved best once
    setBest(Number(localStorage.getItem(BEST) ?? 0));
  }, []);

  /* the result: XP for a win, remember your best */
  const mine = s.scores[meId] ?? 0;
  const top = Math.max(0, ...Object.values(s.scores));
  const winners = s.ids.filter((id) => s.scores[id] === top);
  const won = s.phase === "done" && top > 0 && winners.length === 1 && winners[0] === meId;
  const awarded = useRef(0);
  useEffect(() => {
    if (s.phase !== "done" || awarded.current === s.run) return;
    awarded.current = s.run;
    if (won) {
      award(XP.buzzerWin, "Won a buzzer battle");
      trackDocket("buzz");
    }
    if (mine > best) {
      localStorage.setItem(BEST, String(mine));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- record a new best once the match ends
      setBest(mine);
    }
  }, [s.phase, s.run, won, mine, best]);

  /* the keyboard is a buzzer */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea");
      if (e.code === "Space" && !typing && s.phase !== "intro") e.preventDefault();
      if ((e.code === "Space" || e.key === "Enter") && s.phase === "read" && !typing) {
        e.preventDefault();
        buzz();
      }
      const k = KEYS.indexOf(e.key);
      if (k >= 0 && s.phase === "answer") choose(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [s.phase, buzz, choose]);

  const pending = tried === `${s.i}.${s.locked.length}` && !s.by;
  return { s, w: shown, words, cur, players, meId, paired, isHost, area, setArea, bots, setBots, best, start, buzz, choose, leave, pending, summon, buzzAt, reaction, mine, won, winners, top };
}

export type Match = ReturnType<typeof useBuzzerMatch>;

/* ---------- pieces ---------- */

function Count({ n }: { n: number }) {
  const [v, setV] = useState(n);
  const from = useRef(n);
  useEffect(() => {
    const c = animate(from.current, n, { duration: 0.5, onUpdate: (x) => setV(Math.round(x)), onComplete: () => (from.current = n) });
    return () => c.stop();
  }, [n]);
  return <span className="tabular-nums">{v}</span>;
}

/** A ring that drains over `ms` (or sits still at `fill`). Restarts whenever `k` changes. */
function Ring({ k, ms, fill, color, children }: { k: string; ms: number; fill: number; color: string; children: React.ReactNode }) {
  const calm = useReducedMotion();
  return (
    <div className="relative grid h-12 w-12 shrink-0 place-items-center">
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,246,233,0.2)" strokeWidth="5" />
        <motion.circle
          key={k}
          cx="24"
          cy="24"
          r="20"
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          initial={{ pathLength: fill }}
          animate={{ pathLength: ms ? 0 : fill }}
          transition={{ duration: calm ? 0 : ms / 1000, ease: "linear" }}
        />
      </svg>
      <span className="relative text-[13px] font-[800] tabular-nums">{children}</span>
    </div>
  );
}

function Podium({ p, score, active, out, flash, win }: { p: Player; score: number; active: boolean; out: boolean; flash: number; win?: boolean }) {
  const calm = useReducedMotion();
  return (
    <motion.div animate={{ y: active && !calm ? -7 : 0 }} transition={{ type: "spring", stiffness: 420, damping: 22 }} className={`relative flex min-w-0 flex-1 flex-col items-center ${out ? "opacity-60" : ""}`}>
      <motion.span
        key={flash}
        aria-hidden
        className="absolute -top-1 z-10 h-3.5 w-3.5 rounded-full border-2 border-ink"
        style={{ background: active ? "var(--butter)" : "var(--cream)" }}
        animate={active && !calm ? { scale: [1, 1.5, 1, 1.5, 1], opacity: [1, 0.5, 1, 0.5, 1] } : {}}
        transition={{ duration: 0.7 }}
      />
      <div className="mt-2.5 max-w-full truncate rounded-xl border-[2.5px] border-ink px-2.5 py-0.5 text-[13px] font-[800]" style={{ background: p.color }}>
        {win && <span aria-hidden>★ </span>}
        {p.name}
        {p.me && <span className="font-[650] text-ink/60"> (you)</span>}
      </div>
      <div className="mt-1 w-full rounded-t-2xl border-[3px] border-b-0 border-ink bg-white pb-1 pt-1.5 text-center shadow-[inset_0_-6px_0_rgba(43,37,64,0.06)]">
        <div className="text-[26px] font-[820] leading-none">
          <Count n={score} />
        </div>
        <div className="mt-0.5 text-[12px] font-[700] text-ink/55">{out ? "Locked out" : active ? "Answering" : "points"}</div>
      </div>
      <div className="h-2 w-full rounded-b-lg border-[3px] border-ink bg-ink" />
    </motion.div>
  );
}

function Bulbs({ id, n, players }: { id: string | null; n: number; players: Player[] }) {
  const calm = useReducedMotion();
  const color = players.find((p) => p.id === id)?.color ?? "var(--butter)";
  return (
    <div className="flex justify-between px-1" aria-hidden>
      {Array.from({ length: 9 }, (_, k) => (
        <motion.span
          key={`${n}-${k}`}
          className="h-2.5 w-2.5 rounded-full border border-cream/40"
          style={{ background: n && id ? color : "rgba(255,246,233,0.25)" }}
          animate={n && !calm ? { opacity: [1, 0.2, 1, 0.2, 1], scale: [1, 1.35, 1, 1.35, 1] } : {}}
          transition={{ duration: 0.8, delay: k * 0.04 }}
        />
      ))}
    </div>
  );
}

export function DeckChips({ area, setArea }: { area: AreaPick; setArea: (a: AreaPick) => void }) {
  return (
    <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
      {DECKS.map((d) => (
        <button
          key={d.id}
          onClick={() => setArea(d.id)}
          className={`shrink-0 rounded-full border-2 border-ink px-2.5 py-1 text-[13px] font-[750] ${area === d.id ? "bg-ink text-cream" : "bg-white"}`}
        >
          {d.name}
        </button>
      ))}
    </div>
  );
}

/** What the judge says in the speech bubble. */
export function judgeSays(m: Match): React.ReactNode {
  const { s, players, cur } = m;
  const nameOf = (id: string | null) => players.find((p) => p.id === id)?.name ?? "Nobody";
  const line = "text-[16px] font-[700] leading-snug";
  if (s.phase === "intro") return <p className={line}>Welcome to the buzzer battle! First to buzz gets the shot. A miss gives everyone else a steal.</p>;
  if (s.phase === "done") return <p className={line}>{m.winners.length === 1 && m.top > 0 ? `${nameOf(m.winners[0])} takes the match!` : "A tie! Great game."}</p>;
  if (s.phase === "reveal" && cur) {
    const win = s.last?.ok ? nameOf(s.last.id) : null;
    return <p className={line}>{win ? `${win} got it: ${cur.term.term}.` : `Nobody got it. It was ${cur.term.term}.`}</p>;
  }
  if (s.phase === "answer") return <p className={line}>{nameOf(s.by)} buzzed in!</p>;
  if (cur) return <p className={line}>{s.locked.length ? "Steal! Anyone left, buzz now." : s.i === 0 && m.w === 0 ? "Think fast..." : cur.ask}</p>;
  return null;
}

/** The activity panel: board, podiums and your controls. */
export function BuzzerBoard({ m, leave }: { m: Match; leave: () => void }) {
  const { s, cur, players, meId } = m;
  const calm = useReducedMotion();
  const names = useNames();
  const playing = s.phase === "read" || s.phase === "answer" || s.phase === "reveal";
  const reading = s.phase === "read" && m.w < m.words.length;
  const amLocked = s.locked.includes(meId);
  const myTurn = s.phase === "answer" && s.by === meId;
  const answerer = players.find((p) => p.id === s.by);
  const partnerAround = m.paired ? true : partnerIn("buzz") !== null;

  /* ---------- before the match ---------- */
  if (s.phase === "intro") {
    return (
      <div className="space-y-3">
        <div>
          <div className="text-[17px] font-[820]">Buzzer battle</div>
          <p className="mt-0.5 text-[13.5px] leading-snug text-ink/65">
            {m.paired
              ? `${m.isHost ? "You and" : "Waiting for the host. You and"} ${names[m.meId === "a" ? "b" : "a"]} race on the same definitions. First buzz wins the turn.`
              : "Race one or two bots to the answer. First buzz wins the turn, and a miss gives the others a steal."}
          </p>
        </div>
        <div className="text-[13px] font-bold text-ink/55">Topic</div>
        <DeckChips area={m.area} setArea={m.setArea} />
        {!m.paired && (
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-bold text-ink/55">Opponents</span>
            {[1, 2].map((n) => (
              <button key={n} onClick={() => m.setBots(n)} className={`rounded-full border-2 border-ink px-3 py-1 text-[13px] font-[750] ${m.bots === n ? "bg-ink text-cream" : "bg-white"}`}>
                {n === 1 ? "Pip" : "Pip and Bolt"}
              </button>
            ))}
          </div>
        )}
        {m.isHost ? (
          <button onClick={m.start} className={`${BTN} bg-coral text-cream`}>
            Start the match
          </button>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-ink/30 bg-white/60 p-3 text-[13.5px] font-[650]">Waiting for the host to start. You&apos;ll be pulled to the podium when it begins.</p>
        )}
        {m.best > 0 && <p className="text-[13px] font-semibold text-ink/55">Your best score: {m.best}.</p>}
        {!m.paired && !partnerAround && <p className="text-[13px] font-semibold text-ink/55">Make a team to play your partner head to head.</p>}
        <button onClick={leave} className="text-[13px] font-bold text-ink/60 underline underline-offset-4">
          Step away
        </button>
      </div>
    );
  }

  /* ---------- the final standings ---------- */
  if (s.phase === "done") {
    const ranked = [...players].sort((a, b) => (s.scores[b.id] ?? 0) - (s.scores[a.id] ?? 0));
    const missed = s.deck.map((q, k) => ({ q, k })).filter(({ k }) => s.wins[k] !== meId);
    return (
      <div>
        <div className="text-[13px] font-bold text-ink/50">Match over</div>
        <motion.div initial={{ scale: 0.7, rotate: -4 }} animate={{ scale: 1, rotate: -1 }} transition={{ type: "spring", stiffness: 300, damping: 12 }} className="mt-1 inline-block text-[30px] font-[820] leading-tight">
          {m.won ? "You win!" : m.winners.length === 1 && m.top > 0 ? `${ranked[0].name} wins` : "It's a tie"}
        </motion.div>
        {m.won && <span className="ml-2 rounded-full border-2 border-ink bg-butter px-3 py-0.5 text-[13px] font-[800]">+{XP.buzzerWin} XP</span>}
        <ol className="mt-3 space-y-1.5">
          {ranked.map((p, k) => (
            <motion.li
              key={p.id}
              initial={calm ? false : { x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: k * 0.1 }}
              className="flex items-center gap-2.5 rounded-2xl border-[2.5px] border-ink bg-white px-3 py-1.5"
            >
              <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-ink text-[13px] font-[800]" style={{ background: p.color }}>
                {k + 1}
              </span>
              <span className="flex-1 truncate text-[14.5px] font-[750]">
                {p.name}
                {p.me && " (you)"}
              </span>
              <span className="text-[13px] font-semibold text-ink/55">{s.got[p.id] ?? 0} right</span>
              <b className="w-14 text-right text-[18px] tabular-nums">{s.scores[p.id] ?? 0}</b>
            </motion.li>
          ))}
        </ol>
        {m.mine >= m.best && m.mine > 0 && <p className="mt-2 text-[13px] font-[750]">New personal best score.</p>}
        <div className="mt-4 flex flex-wrap gap-2.5">
          {m.isHost ? (
            <button onClick={m.start} className={`${BTN} bg-coral text-cream`}>
              Rematch
            </button>
          ) : (
            <span className="self-center text-[13px] font-semibold text-ink/60">Host can start a rematch.</span>
          )}
          <button onClick={leave} className={`${BTN} bg-white`}>
            Step away
          </button>
        </div>
        {missed.length > 0 && (
          <div className="mt-5">
            <div className="text-[13px] font-bold text-ink/50">Learn these before the next match</div>
            <ul className="mt-1 divide-y-2 divide-dashed divide-ink/15">
              {missed.map(({ q }) => (
                <li key={q.term.term} className="py-2">
                  <b className="text-[14.5px]">{q.term.term}</b>
                  <p className="text-[13.5px] leading-snug text-ink/70">{q.term.def}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  if (!playing || !cur) return null;

  /* ---------- on air ---------- */
  const ringMode = s.phase === "answer" ? { k: `a${s.i}.${s.locked.length}.${s.by}`, ms: ANSWER_MS, fill: 1, label: "" } : s.phase === "read" && !reading ? { k: `l${s.i}.${s.locked.length}`, ms: LATE_MS, fill: 1, label: "" } : { k: `r${s.i}.${m.w}.${s.phase}`, ms: 0, fill: s.phase === "reveal" ? 0 : m.words.length ? m.w / m.words.length : 0, label: "" };
  const grid = players.length === 3 ? "grid-cols-3" : "grid-cols-2";
  const lastWinner = s.last?.ok ? players.find((p) => p.id === s.last?.id) : null;

  return (
    <div className="space-y-3">
      <div className="rounded-[20px] border-[3px] border-ink bg-ink p-3 text-cream shadow-[0_4px_0_rgba(43,37,64,0.35)]">
        <Bulbs id={s.flash?.id ?? null} n={s.flash && s.phase === "answer" ? s.flash.n : 0} players={players} />
        <div className="mt-2 flex items-start gap-3">
          <Ring k={ringMode.k} ms={ringMode.ms} fill={ringMode.fill} color={s.phase === "answer" ? "var(--coral)" : "var(--butter)"}>
            {s.i + 1}
          </Ring>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-bold text-cream/60">
              Question {s.i + 1} of {s.deck.length}
              {s.locked.length > 0 && s.phase !== "reveal" ? " · steal" : ""}
            </div>
            <p className="mt-0.5 min-h-[3.4em] text-[clamp(15px,3.8vw,18px)] font-[720] leading-snug" aria-live="polite">
              {m.words.map((word, k) => (
                <span key={`${s.i}-${k}`} className={`inline-block whitespace-pre transition-[opacity,transform] duration-150 ${k < m.w || s.phase === "reveal" ? "opacity-100" : "translate-y-1 opacity-0"}`}>
                  {word}{" "}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>

      <div className={`grid items-end gap-2 ${grid}`}>
        {players.map((p) => (
          <Podium key={p.id} p={p} score={s.scores[p.id] ?? 0} active={s.by === p.id} out={s.locked.includes(p.id) && s.phase !== "reveal"} flash={s.flash?.n ?? 0} win={s.phase === "reveal" && s.last?.ok && s.last.id === p.id} />
        ))}
      </div>

      {s.phase === "read" && (
        <div className="flex flex-col items-center gap-1.5 py-0.5">
          <motion.button
            onClick={m.buzz}
            disabled={amLocked || m.pending}
            whileTap={{ scale: 0.92, y: 6 }}
            aria-label="Buzz in"
            className="grid h-24 w-24 place-items-center rounded-full border-[3px] border-ink bg-white shadow-[0_6px_0_var(--ink)] focus-visible:outline-4 focus-visible:outline-offset-4 disabled:opacity-50"
          >
            <span className="grid h-[78%] w-[78%] place-items-center rounded-full border-[3px] border-ink bg-coral shadow-[inset_0_-7px_0_rgba(0,0,0,0.18)]">
              <span className="text-[17px] font-[820] text-cream [-webkit-text-stroke:0.04em_var(--ink)] [paint-order:stroke_fill]">BUZZ</span>
            </span>
          </motion.button>
          <span className="text-[13px] font-semibold text-ink/65">
            {amLocked ? "You missed this one. Wait for the next question." : m.pending ? "Buzzing..." : (
              <>
                <span className="hidden md:inline">Press space or enter</span>
                <span className="md:hidden">Tap</span> the moment you know it
              </>
            )}
          </span>
        </div>
      )}

      {s.phase === "answer" && !myTurn && (
        <p className="rounded-2xl border-2 border-dashed border-ink/30 bg-white/60 p-3 text-center text-[14px] font-[700]">{answerer?.name ?? "Someone"} is answering. If they miss, you get the steal.</p>
      )}

      {(myTurn || s.phase === "reveal") && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {cur.options.map((opt, k) => {
            const show = s.phase === "reveal";
            const bg = show && opt === cur.term.term ? "#a6dcc8" : show && s.picked === k ? "#f5a9b8" : "#ffffff";
            return (
              <motion.button
                key={opt}
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: k * 0.04 }}
                onClick={() => m.choose(k)}
                disabled={!myTurn}
                className="flex items-center gap-3 rounded-2xl border-[2.5px] border-ink px-3.5 py-3 text-left text-[15px] font-[700] shadow-[0_3px_0_var(--ink)] transition-transform active:translate-y-0.5 active:shadow-none"
                style={{ background: bg }}
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream text-[13px] font-[800]">{k + 1}</span>
                {opt}
              </motion.button>
            );
          })}
        </div>
      )}

      {s.phase === "reveal" && (
        <div className="mx-auto w-fit rounded-full border-2 border-ink px-3.5 py-1 text-[13.5px] font-[750]" style={{ background: lastWinner ? "#a6dcc8" : "#f5a9b8" }}>
          {lastWinner ? `${lastWinner.name} +${s.last?.pts}` : s.last?.id ? "Missed" : "Nobody buzzed"}
        </div>
      )}
      {s.phase === "read" && s.last && !s.last.ok && s.last.id && (
        <div className="mx-auto w-fit rounded-full border-2 border-ink bg-[#f5a9b8] px-3.5 py-1 text-[13.5px] font-[750]">
          {players.find((p) => p.id === s.last?.id)?.name} missed{s.last.pts ? ` (${s.last.pts})` : ""}. Steal!
        </div>
      )}

      <div className="flex justify-end">
        <button onClick={leave} className="text-[13px] font-bold text-ink/60 underline underline-offset-4">
          Step away
        </button>
      </div>
    </div>
  );
}
