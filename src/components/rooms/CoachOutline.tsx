"use client";

import { useEffect, useState } from "react";
import { PI_SAY, piTitle } from "@/lib/data/pis";
import type { PracticeCase } from "@/lib/data/cases";
import { CARD } from "./RoomShell";
import { coachFor } from "@/lib/data/piCoach";

/* District's coached prep: one box per indicator with a hint for what to say. The hints fade as
   you log Courtroom runs. Full hints at first, then just a starter, then nothing unless you peek.
   (Worked examples first, then fading them out, is how novices learn fastest.) */

const RUNS = "verdict.court.v1";

export function CoachOutline({ c }: { c: PracticeCase }) {
  const KEY = `verdict.outline.${c.id}`;
  const [runs, setRuns] = useState(0);
  const [lines, setLines] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState("");
  const [peek, setPeek] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved runs and this case's outline
      setRuns((JSON.parse(localStorage.getItem(RUNS) ?? "[]") as unknown[]).length);
      setLines(JSON.parse(localStorage.getItem(KEY) ?? "{}"));
    } catch {}
    setLoaded(KEY);
  }, [KEY]);
  useEffect(() => {
    if (loaded !== KEY) return;
    const t = setTimeout(() => localStorage.setItem(KEY, JSON.stringify(lines)), 300);
    return () => clearTimeout(t);
  }, [lines, KEY, loaded]);

  const stage = runs < 2 ? "full" : runs < 4 ? "starter" : "none";
  const stageNote =
    stage === "full"
      ? "Full hints for now. They fade after two Courtroom runs."
      : stage === "starter"
        ? "Hints are fading: just a starter now. After four runs they're gone."
        : "No hints now. You've got this; peek only if you're stuck.";

  const filled = c.pis.filter((p) => (lines[p] ?? "").trim().length > 10).length;

  return (
    <section className={`${CARD} p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[17px] font-[820]">Coach&apos;s outline</h3>
          <p className="mt-0.5 text-[13px] leading-snug text-ink/60">{stageNote}</p>
        </div>
        <span className="shrink-0 rounded-full border-2 border-ink bg-butter px-2 py-0.5 text-[12px] font-[800] tabular-nums">{filled}/5</span>
      </div>

      <div className="mt-3 rounded-2xl border-2 border-dashed border-ink/30 bg-white/60 p-3 text-[13.5px] leading-snug">
        <b>Open with your answer:</b> &ldquo;We recommend ___, because ___.&rdquo; Then take each indicator in turn and say its name out loud so the judge can tick it.
      </div>

      <ol className="mt-3 space-y-3">
        {c.pis.map((code, i) => {
          const title = piTitle(code);
          const say = PI_SAY[code] ?? coachFor(code).say;
          const show = stage === "full" || peek[code];
          return (
            <li key={code} className="rounded-2xl border-[2.5px] border-ink bg-white p-3">
              <div className="text-[12px] font-bold text-ink/50">Indicator {i + 1}</div>
              <div className="text-[14.5px] font-[780] leading-snug">{title}</div>
              {show ? (
                <ul className="mt-1.5 space-y-1">
                  {say.map((s) => (
                    <li key={s} className="flex gap-2 text-[13px] leading-snug text-ink/70">
                      <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-ink/50" />
                      {s}
                    </li>
                  ))}
                </ul>
              ) : stage === "starter" && say[0] ? (
                <p className="mt-1.5 text-[13px] italic text-ink/60">Starter: {say[0].split(" ").slice(0, 5).join(" ")}…</p>
              ) : null}
              {!show && (
                <button onClick={() => setPeek((p) => ({ ...p, [code]: true }))} className="mt-1 text-[12px] font-bold text-ink/50 underline underline-offset-2">
                  Peek at the hint
                </button>
              )}
              <textarea
                value={lines[code] ?? ""}
                onChange={(e) => setLines((l) => ({ ...l, [code]: e.target.value }))}
                rows={2}
                placeholder={`"Our ${["first", "second", "third", "fourth", "fifth"][i]} indicator is to ${title.toLowerCase()}. For this business, that means…"`}
                className="mt-2 w-full resize-y rounded-xl border-2 border-ink/70 bg-cream/60 p-2 text-[13.5px] leading-snug outline-none placeholder:text-ink/30 focus:bg-mint/20"
              />
            </li>
          );
        })}
      </ol>

      <div className="mt-3 rounded-2xl border-2 border-dashed border-ink/30 bg-white/60 p-3 text-[13.5px] leading-snug">
        <b>Close with the ask:</b> &ldquo;To sum up, we recommend ___. The first step is ___ by ___.&rdquo; Decide now which partner answers which kind of judge question.
      </div>
    </section>
  );
}
