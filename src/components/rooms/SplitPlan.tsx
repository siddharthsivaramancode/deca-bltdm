"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useShared, usePairSeat } from "@/lib/team";
import { sfx } from "@/lib/sfx";
import type { PracticeCase } from "@/lib/data/cases";
import { piTitle } from "@/lib/data/pis";
import type { Who } from "@/lib/grader";
import { BTN, CARD } from "./RoomShell";

/* Working as a team: draft the five indicators before you walk in (snake order, so nobody gets
   all the good ones), then decide who opens and who closes, and who takes which judge question.
   The live round shows each partner their part, and the grader checks you both carried it. */

export interface Split {
  pis: Record<string, Who>;
  open: Who;
  close: Who;
  q1: Who;
}

const fresh = (c: PracticeCase): Split => ({
  pis: Object.fromEntries(c.pis.map((code, i) => [code, i % 2 === 0 ? "a" : "b"])) as Record<string, Who>,
  open: "a",
  close: "b",
  q1: "b",
});

/** The split for this case. On a team both partners see and change the same one. */
export function useSplit(c: PracticeCase): [Split, (s: Split) => void] {
  const [saved, save] = useShared<Split | null>(`split.${c.id}`, null);
  const split = useMemo(() => (saved ? { ...fresh(c), ...saved } : fresh(c)), [saved, c]);
  return [split, save];
}

/* the draft: who picked what, in order. Shared, so both devices see the same table. */
interface Draft {
  on: boolean;
  order: { code: string; who: Who }[];
}
const NO_DRAFT: Draft = { on: false, order: [] };
/** snake order: a, b, b, a, a, b ... */
const turnOf = (n: number): Who => (Math.floor((n + 1) / 2) % 2 === 0 ? "a" : "b");

export function SplitPlan({ c, names }: { c: PracticeCase; names: Record<Who, string> }) {
  const [s, save] = useSplit(c);
  const [draft, setDraft] = useShared<Draft>(`draft.${c.id}`, NO_DRAFT);
  const seat = usePairSeat();
  const calm = useReducedMotion();

  const taken = new Set(draft.order.map((o) => o.code));
  const left = c.pis.filter((code) => !taken.has(code));
  const turn = turnOf(draft.order.length);
  const finished = draft.on && left.length === 0;
  // paired, you pick on your own turn; alone, you pick for whoever's turn it is
  const canPick = draft.on && !finished && (seat === null || seat === turn);
  const count = (w: Who) => Object.values(s.pis).filter((x) => x === w).length;

  const bulk = (pis: Record<string, Who>) => save({ ...s, pis });

  const pick = (code: string) => {
    if (!canPick) return;
    sfx("pop");
    setDraft({ on: true, order: [...draft.order, { code, who: turn }] });
    bulk({ ...s.pis, [code]: turn });
  };
  const deal = () => {
    sfx("flip");
    setDraft({ on: true, order: [] });
  };
  const reset = () => {
    sfx("whoosh");
    setDraft(NO_DRAFT);
  };
  const auto = () => {
    sfx("pop");
    const order = c.pis.map((code, i) => ({ code, who: turnOf(i) }));
    setDraft({ on: true, order });
    bulk(Object.fromEntries(order.map((o) => [o.code, o.who])) as Record<string, Who>);
  };
  const allMine = () => {
    sfx("pop");
    const who: Who = seat ?? "a";
    setDraft({ on: true, order: c.pis.map((code) => ({ code, who })) });
    bulk(Object.fromEntries(c.pis.map((code) => [code, who])) as Record<string, Who>);
  };

  const pill = (on: boolean, w: Who) => `rounded-full border-2 border-ink px-2.5 py-0.5 text-[13px] font-[750] ${on ? (w === "a" ? "bg-butter" : "bg-lilac") : "bg-white opacity-60"}`;
  const pickRow = (label: string, value: Who, onPick: (w: Who) => void) => (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[13.5px] font-[700]">{label}</span>
      <span className="flex gap-1">
        {(["a", "b"] as const).map((w) => (
          <button key={w} onClick={() => onPick(w)} className={pill(value === w, w)}>
            {names[w]}
          </button>
        ))}
      </span>
    </div>
  );

  const card = (code: string, owner?: Who, idx?: number) => (
    <motion.button
      key={code}
      layout={!calm}
      layoutId={`pi-${c.id}-${code}`}
      initial={calm ? false : { rotateY: 90, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 340, damping: 26, delay: owner || idx === undefined ? 0 : idx * 0.07 }}
      onClick={() => !owner && pick(code)}
      disabled={!!owner || !canPick}
      aria-label={owner ? `${piTitle(code)}, taken by ${names[owner]}` : `Claim ${piTitle(code)}`}
      className={`rounded-xl border-[2.5px] border-ink px-2.5 py-2 text-left text-[13px] font-[700] leading-snug shadow-[0_3px_0_var(--ink)] ${
        owner ? (owner === "a" ? "bg-butter" : "bg-lilac") : canPick ? "bg-white hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none" : "bg-white opacity-70"
      }`}
    >
      {piTitle(code)}
    </motion.button>
  );

  return (
    <section className={`${CARD} p-5`}>
      <h3 className="text-[17px] font-[820]">Draft your indicators</h3>
      <p className="mt-0.5 text-[13px] leading-snug text-ink/60">
        Judges score the team, but they notice when one person does all the talking. Take turns claiming indicators, and aim for close to half each. {names.a} has {count("a")}, {names.b} has {count("b")}.
      </p>

      {!draft.on ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={deal} className={`${BTN} bg-coral text-cream`}>
            Deal the cards
          </button>
          <button onClick={auto} className={`${BTN} bg-white`}>
            Auto-split
          </button>
          {seat === null && (
            <button onClick={allMine} className={`${BTN} bg-white`}>
              I&apos;ll take all
            </button>
          )}
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between gap-2 text-[13.5px] font-[750]" aria-live="polite">
            <span className="rounded-full border-2 border-ink px-3 py-0.5" style={{ background: finished ? "var(--mint)" : turn === "a" ? "var(--butter)" : "var(--lilac)" }}>
              {finished ? "Draft done" : seat === null || seat === turn ? `${names[turn]}, your pick` : `${names[turn]} is picking...`}
            </span>
            <button onClick={reset} className="text-[13px] font-bold text-ink/60 underline underline-offset-4">
              Redo draft
            </button>
          </div>

          {left.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2" style={{ perspective: 800 }}>
              {left.map((code, idx) => card(code, undefined, idx))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {(["a", "b"] as const).map((w) => (
              <div key={w} className="min-h-[3.5rem] rounded-2xl border-2 border-dashed border-ink/30 bg-white/50 p-2">
                <div className="mb-1.5 text-[13px] font-[800]">{names[w]}</div>
                <div className="space-y-1.5">{draft.order.filter((o) => o.who === w).map((o) => card(o.code, w))}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <details className="mt-3">
        <summary className="cursor-pointer text-[13px] font-bold text-ink/60">Change by hand</summary>
        <ul className="mt-2 space-y-2">
          {c.pis.map((code) => (
            <li key={code} className="flex items-center justify-between gap-2 rounded-xl border-2 border-ink/20 bg-white px-2.5 py-1.5">
              <span className="text-[13px] font-[650] leading-snug">{piTitle(code)}</span>
              <span className="flex shrink-0 gap-1">
                {(["a", "b"] as const).map((w) => (
                  <button key={w} onClick={() => bulk({ ...s.pis, [code]: w })} className={pill(s.pis[code] === w, w)}>
                    {names[w]}
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </details>

      <div className="mt-3 space-y-2">
        {pickRow("Opens with the recommendation", s.open, (w) => save({ ...s, open: w }))}
        {pickRow("Closes with the first step", s.close, (w) => save({ ...s, close: w }))}
        {pickRow("Takes the judge's first question", s.q1, (w) => save({ ...s, q1: w }))}
      </div>
      <div className="mt-3 rounded-2xl border-2 border-dashed border-ink/30 bg-white/60 p-3 text-[13px] leading-snug">
        <b>Hand-offs win points.</b> End your part with a bridge: &ldquo;…and {names[s.open === "a" ? "b" : "a"]} will explain how we&apos;ll roll it out.&rdquo; While your partner talks, stay engaged: nod, look at the judge, and point to your notes if they lose their place.
      </div>
    </section>
  );
}
