"use client";

import { useMemo } from "react";
import { useShared } from "@/lib/team";
import type { PracticeCase } from "@/lib/data/cases";
import { piTitle } from "@/lib/data/pis";
import type { Who } from "@/lib/grader";
import { CARD } from "./RoomShell";

/* Working as a team: split the five indicators before you walk in, decide who opens and who
   closes, and who takes which judge question. The live round shows each partner their part, and
   the grader checks you both carried it. */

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

export function SplitPlan({ c, names }: { c: PracticeCase; names: Record<Who, string> }) {
  const [s, save] = useSplit(c);
  const pill = (on: boolean, w: Who) => `rounded-full border-2 border-ink px-2.5 py-0.5 text-[12.5px] font-[750] ${on ? (w === "a" ? "bg-butter" : "bg-lilac") : "bg-white opacity-60"}`;
  const pick = (label: string, value: Who, onPick: (w: Who) => void) => (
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
  const count = (w: Who) => Object.values(s.pis).filter((x) => x === w).length;

  return (
    <section className={`${CARD} p-5`}>
      <h3 className="text-[17px] font-[820]">Split it with your partner</h3>
      <p className="mt-0.5 text-[13px] leading-snug text-ink/60">
        Judges score the team, but they notice when one person does all the talking. Aim for close to half each. {names.a} has {count("a")}, {names.b} has {count("b")}.
      </p>
      <ul className="mt-3 space-y-2">
        {c.pis.map((code) => (
          <li key={code} className="flex items-center justify-between gap-2 rounded-xl border-2 border-ink/20 bg-white px-2.5 py-1.5">
            <span className="text-[13px] font-[650] leading-snug">{piTitle(code)}</span>
            <span className="flex shrink-0 gap-1">
              {(["a", "b"] as const).map((w) => (
                <button key={w} onClick={() => save({ ...s, pis: { ...s.pis, [code]: w } })} className={pill(s.pis[code] === w, w)}>
                  {names[w]}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 space-y-2">
        {pick("Opens with the recommendation", s.open, (w) => save({ ...s, open: w }))}
        {pick("Closes with the first step", s.close, (w) => save({ ...s, close: w }))}
        {pick("Takes the judge's first question", s.q1, (w) => save({ ...s, q1: w }))}
      </div>
      <div className="mt-3 rounded-2xl border-2 border-dashed border-ink/30 bg-white/60 p-3 text-[13px] leading-snug">
        <b>Hand-offs win points.</b> End your part with a bridge: &ldquo;…and {names[s.open === "a" ? "b" : "a"]} will explain how we&apos;ll roll it out.&rdquo; While your partner talks, stay engaged: nod, look at the judge, and point to your notes if they lose their place.
      </div>
    </section>
  );
}
