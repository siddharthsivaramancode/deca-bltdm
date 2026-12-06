"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { AREAS, VOCAB, type Term } from "@/lib/data/vocab";
import type { InstructionalAreaId } from "@/lib/types";
import { BTN } from "./RoomShell";
import { WalkShell } from "./WalkShell";
import type { Reaction } from "./JudgeStage";

/* The Buzzer Room: the judge reads a definition out loud, word by word. Buzz the moment you know
   the word, then pick it from four terms in the same area.
   Right: +100, plus up to +50 for buzzing early. Wrong after an early buzz: −50.
   The final score is multiplied by accuracy, so mashing the buzzer never wins. */

const ROUND = 12;
const WORD_MS = 260;
const LATE_MS = 2600;
const ANSWER_MS = 6000;
const BEST = "verdict.buzz.best";
const KEYS = ["1", "2", "3", "4"];
const ASKS = ["Hey, what's this?", "Quick one. What's the word?", "Name this one:", "Buzz if you know it:", "What am I describing?"];

type Phase = "intro" | "read" | "answer" | "reveal" | "done";
type Result = { term: Term; ok: boolean; pts: number; note: string };
type Q = { term: Term; options: string[]; ask: string };

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

function deal(area: InstructionalAreaId | "mix"): Q[] {
  const pool = area === "mix" ? VOCAB : VOCAB.filter((t) => t.area === area);
  return shuffle(pool)
    .slice(0, ROUND)
    .map((term, i) => {
      // wrong answers come from the same area, the words people actually mix up
      const same = VOCAB.filter((t) => t.area === term.area && t !== term);
      const twins = shuffle(same.length >= 3 ? same : VOCAB.filter((t) => t !== term)).slice(0, 3);
      return { term, options: shuffle([term, ...twins]).map((t) => t.term), ask: ASKS[i % ASKS.length] };
    });
}

const DECKS: { id: InstructionalAreaId | "mix"; name: string }[] = [
  { id: "mix", name: "Everything mixed" },
  ...(Object.keys(AREAS) as InstructionalAreaId[])
    .filter((a) => VOCAB.filter((t) => t.area === a).length >= 6)
    .map((a) => ({ id: a, name: AREAS[a].name })),
];

export function Buzzer() {
  const [area, setArea] = useState<InstructionalAreaId | "mix">("mix");
  const [phase, setPhase] = useState<Phase>("intro");
  const [deck, setDeck] = useState<Q[]>([]);
  const [i, setI] = useState(0);
  const [w, setW] = useState(0);
  const [early, setEarly] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [best, setBest] = useState(0);
  const [reaction, setReaction] = useState<Reaction>(null);
  const [buzzAt, setBuzzAt] = useState(0);

  const cur = deck[Math.min(i, deck.length - 1)];
  const words = useMemo(() => (cur ? cur.term.def.split(" ") : []), [cur]);
  const raw = results.reduce((s, r) => s + r.pts, 0);
  const right = results.filter((r) => r.ok).length;
  let streak = 0;
  for (let k = results.length - 1; k >= 0 && results[k].ok; k--) streak++;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved best once
    setBest(Number(localStorage.getItem(BEST) ?? 0));
  }, []);

  const start = () => {
    setDeck(deal(area));
    setResults([]);
    setI(0);
    setW(0);
    setPicked(null);
    setReaction(null);
    setPhase("read");
  };

  const record = useCallback((r: Result) => {
    setResults((rs) => [...rs, r]);
    setReaction({ kind: r.ok ? "yes" : "no", at: performance.now() });
    setPhase("reveal");
  }, []);

  const buzz = useCallback(() => {
    if (phase !== "read") return;
    setEarly((words.length - w) / words.length);
    setBuzzAt(performance.now());
    setPhase("answer");
  }, [phase, w, words.length]);

  const choose = useCallback(
    (k: number) => {
      if (phase !== "answer" || !cur) return;
      setPicked(k);
      const ok = cur.options[k] === cur.term.term;
      const pts = ok ? 100 + Math.round(50 * early) : early > 0 ? -50 : 0;
      record({
        term: cur.term,
        ok,
        pts,
        note: ok ? `+${pts}${early > 0 ? ", buzzed early" : ""}` : k < 0 ? "Out of time" : early > 0 ? "−50 for an early miss" : "No points",
      });
    },
    [phase, cur, early, record],
  );

  // the judge reads one word at a time, then gives you a moment to buzz
  useEffect(() => {
    if (phase !== "read" || !cur) return;
    if (w < words.length) {
      const t = setTimeout(() => setW(w + 1), w === 0 ? 900 : WORD_MS);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => record({ term: cur.term, ok: false, pts: 0, note: "Didn't buzz" }), LATE_MS);
    return () => clearTimeout(t);
  }, [phase, w, words.length, cur, record]);

  useEffect(() => {
    if (phase !== "answer") return;
    const t = setTimeout(() => choose(-1), ANSWER_MS);
    return () => clearTimeout(t);
  }, [phase, choose]);

  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => {
      if (i + 1 >= deck.length) setPhase("done");
      else {
        setI(i + 1);
        setW(0);
        setPicked(null);
        setPhase("read");
      }
    }, 1900);
    return () => clearTimeout(t);
  }, [phase, i, deck.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea");
      if (e.code === "Space" && !typing) e.preventDefault(); // space is the buzzer here, never a page scroll
      if ((e.code === "Space" || e.key === "Enter") && phase === "read") {
        e.preventDefault();
        buzz();
      }
      const k = KEYS.indexOf(e.key);
      if (k >= 0 && phase === "answer") choose(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, buzz, choose]);

  const acc = results.length ? right / results.length : 0;
  const final = Math.max(0, Math.round(raw * acc));
  useEffect(() => {
    if (phase === "done" && final > best) {
      localStorage.setItem(BEST, String(final));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- record a new best once the round ends
      setBest(final);
    }
  }, [phase, final, best]);

  const shaky = useMemo(() => {
    const by: Record<string, { n: number; ok: number }> = {};
    for (const r of results) {
      const k = AREAS[r.term.area].name;
      by[k] ??= { n: 0, ok: 0 };
      by[k].n++;
      if (r.ok) by[k].ok++;
    }
    return Object.entries(by)
      .filter(([, v]) => v.ok < v.n)
      .sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n)[0]?.[0];
  }, [results]);

  const playing = phase === "read" || phase === "answer" || phase === "reveal";
  const last = results[results.length - 1];

  /* ---------- what the judge is saying ---------- */
  const said =
    phase === "intro" ? (
      <p className="text-[16px] font-[700] leading-snug">Come on up to the podium! I read a definition, you buzz the moment you know the word.</p>
    ) : phase === "done" ? (
      <p className="text-[16px] font-[700] leading-snug">That&apos;s the round! {final >= best && final > 0 ? "New record, nice." : "Let's see how you did."}</p>
    ) : phase === "reveal" && last ? (
      <p className="text-[16px] font-[750] leading-snug">{last.ok ? `Yes! ${last.term.term}.` : `Not quite. That's ${last.term.term}.`}</p>
    ) : cur ? (
      <div>
        <div className="text-[13px] font-bold text-ink/55">{w === 0 && i === 0 ? "Think fast…" : cur.ask}</div>
        <p className="mt-1 min-h-[2.6em] text-[clamp(15px,3.8vw,18px)] font-[720] leading-snug">
          {words.map((word, k) => (
            <span
              key={`${i}-${k}`}
              className={`inline-block whitespace-pre transition-[opacity,transform] duration-150 ${k < w ? "opacity-100" : "translate-y-1 opacity-0"}`}
            >
              {word}{" "}
            </span>
          ))}
        </p>
      </div>
    ) : null;

  const chips = (
    <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
      {DECKS.map((d) => (
        <button
          key={d.id}
          onClick={() => setArea(d.id)}
          className={`shrink-0 rounded-full border-2 border-ink px-2.5 py-1 text-[12.5px] font-[750] ${area === d.id ? "bg-ink text-cream" : "bg-white"}`}
        >
          {d.name}
        </button>
      ))}
    </div>
  );

  return (
    <WalkShell
      room="buzz"
      variant="buzz"
      says={said}
      talking={phase === "read" && w < words.length}
      reaction={reaction}
      buzzAt={buzzAt}
      onArrive={start}
      onLeave={() => setPhase("intro")}
      hint={
        <div>
          <div className="text-[15px] font-[800]">Walk up to the buzzer podium to start.</div>
          <div className="mt-0.5 text-[13px] leading-snug text-ink/65">
            Words come from the whole BMA exam. Pick a topic first if you like.{best > 0 && ` Your best: ${best}.`}
          </div>
          <div className="mt-2">{chips}</div>
        </div>
      }
    >
      {(_, leave) => (
        <div>
          {playing && cur && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-[13px] font-[800]">
                <span className="flex items-center gap-2">
                  <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 tabular-nums">
                    {Math.min(i + 1, ROUND)} / {ROUND}
                  </span>
                  {streak >= 2 && <span className="rounded-full border-2 border-ink bg-butter px-2.5 py-0.5">{streak} in a row</span>}
                </span>
                <button onClick={leave} className="text-ink/60 underline underline-offset-4">
                  Step away
                </button>
              </div>
              {phase === "read" ? (
                <div className="flex flex-col items-center gap-2 py-1">
                  <motion.button
                    onClick={buzz}
                    whileTap={{ scale: 0.92, y: 6 }}
                    aria-label="Buzz in"
                    className="grid h-28 w-28 place-items-center rounded-full border-[3px] border-ink bg-white shadow-[0_7px_0_var(--ink)]"
                  >
                    <span className="grid h-[78%] w-[78%] place-items-center rounded-full border-[3px] border-ink bg-coral shadow-[inset_0_-7px_0_rgba(0,0,0,0.18)]">
                      <span className="text-[18px] font-[820] text-cream [-webkit-text-stroke:0.04em_var(--ink)] [paint-order:stroke_fill]">BUZZ</span>
                    </span>
                  </motion.button>
                  <span className="text-[12.5px] font-semibold text-ink/60">
                    <span className="hidden md:inline">Press space</span>
                    <span className="md:hidden">Tap</span> the moment you know it
                  </span>
                  {w >= words.length && (
                    <div className="h-1.5 w-40 overflow-hidden rounded-full border-2 border-ink bg-white">
                      <motion.div className="h-full origin-left bg-coral" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: LATE_MS / 1000, ease: "linear" }} />
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {cur.options.map((opt, k) => {
                      const show = phase === "reveal";
                      const bg = show && opt === cur.term.term ? "#a6dcc8" : show && picked === k ? "#f5a9b8" : "#ffffff";
                      return (
                        <motion.button
                          key={opt}
                          initial={{ y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: k * 0.04 }}
                          onClick={() => choose(k)}
                          disabled={phase !== "answer"}
                          className="flex items-center gap-3 rounded-2xl border-[2.5px] border-ink px-3.5 py-3 text-left text-[15px] font-[700] shadow-[0_3px_0_var(--ink)] transition-transform active:translate-y-0.5 active:shadow-none"
                          style={{ background: bg }}
                        >
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream text-[12px] font-[800]">{k + 1}</span>
                          {opt}
                        </motion.button>
                      );
                    })}
                  </div>
                  {phase === "answer" && (
                    <div className="mx-auto h-1.5 w-full max-w-sm overflow-hidden rounded-full border-2 border-ink bg-white">
                      <motion.div className="h-full origin-left bg-ink" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: ANSWER_MS / 1000, ease: "linear" }} />
                    </div>
                  )}
                  {phase === "reveal" && last && (
                    <div className="mx-auto w-fit rounded-full border-2 border-ink px-3.5 py-1 text-[13.5px] font-[750]" style={{ background: last.ok ? "#a6dcc8" : "#f5a9b8" }}>
                      {last.note}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {phase === "intro" && (
            <div className="space-y-3">
              <div className="text-[13px] font-bold text-ink/55">Topic</div>
              {chips}
              <button onClick={start} className={`${BTN} bg-coral text-cream`}>
                Start the round
              </button>
            </div>
          )}

          {phase === "done" && (
            <div>
              <div className="text-[13px] font-bold text-ink/50">Round over</div>
              <div className="mt-1 flex flex-wrap items-end gap-x-3">
                <motion.span initial={{ scale: 0.6, rotate: -6 }} animate={{ scale: 1, rotate: -2 }} transition={{ type: "spring", stiffness: 300, damping: 12 }} className="inline-block text-[56px] font-[820] leading-none tabular-nums">
                  {final}
                </motion.span>
                {final >= best && final > 0 && <span className="mb-2 rounded-full border-2 border-ink bg-butter px-3 py-0.5 text-[13px] font-[800]">New best</span>}
              </div>
              <p className="mt-2 text-[14.5px] text-ink/75">
                {raw} points × {Math.round(acc * 100)}% accuracy ({right} of {results.length}).
                {shaky && (
                  <>
                    {" "}Shakiest area: <b>{shaky}</b>.
                  </>
                )}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button onClick={start} className={`${BTN} bg-coral text-cream`}>
                  Play again
                </button>
                <button onClick={leave} className={`${BTN} bg-white`}>
                  Step away
                </button>
              </div>
              {results.some((r) => !r.ok) && (
                <div className="mt-5">
                  <div className="text-[13px] font-bold text-ink/50">Learn these before the next round</div>
                  <ul className="mt-1 divide-y-2 divide-dashed divide-ink/15">
                    {results
                      .filter((r) => !r.ok)
                      .map((r) => (
                        <li key={r.term.term} className="py-2">
                          <b className="text-[14.5px]">{r.term.term}</b>
                          <p className="text-[13.5px] leading-snug text-ink/70">{r.term.def}</p>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </WalkShell>
  );
}
