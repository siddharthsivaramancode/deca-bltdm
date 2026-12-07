"use client";

import { useMemo, useState } from "react";
import { meetingLine, type PracticeCase } from "@/lib/data/cases";
import { BAND_NAMES, RUBRIC, bandLabel, bandMid, levelOf } from "@/lib/data/event";
import { piTitle } from "@/lib/data/pis";
import { stamp } from "@/lib/grader";
import { pickQuestions } from "@/lib/judge/brain";
import { useProfile } from "@/lib/profile";
import { BTN, CARD } from "./RoomShell";
import { Timer } from "./Timer";
import { LiveRound, type LiveCue, type RoundResult } from "./LiveRound";
import { ScoreReveal, type RevealRow } from "./ScoreReveal";
import { sfx } from "@/lib/sfx";
import { XP, award, trackDocket } from "@/lib/xp";
import { SplitPlan, useSplit } from "./SplitPlan";

/* One full competitive round, start to finish: 30 minutes of prep, 15 minutes presenting, the
   judge's questions, then the judge's form. Used by Tournament Day (State) and the Finals
   Simulator (ICDC). The rules it enforces come from the DECA guidelines: both partners should
   answer at least one question, and an indicator you never covered can't score well. */

export interface RunResult {
  rp: number; // role-play score out of 100
  covered: number;
  bothAnswered: boolean;
  checks: number; // ICDC "stand-out" checks ticked
}

type Phase = "prep" | "present" | "questions" | "score";
const STEPS: { id: Phase; name: string }[] = [
  { id: "prep", name: "Prep" },
  { id: "present", name: "Present" },
  { id: "questions", name: "Judge's questions" },
  { id: "score", name: "Score it" },
];

const CHECKS = [
  "We gave at least one specific number (a cost, a date or a target).",
  "We named the strongest opposing view and answered it.",
  "We ended with a concrete first step, who does it and by when.",
];


export function EventRun({ c, mode, round, onDone }: { c: PracticeCase; mode: "state" | "icdc"; round: string; onDone: (r: RunResult) => void }) {
  const { profile } = useProfile();
  const p1 = profile?.name || "Partner 1";
  const p2 = profile?.partner || "Partner 2";
  const [phase, setPhase] = useState<Phase>("prep");
  const [notes, setNotes] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);
  const [result, setResult] = useState<RoundResult | null>(null);
  const [reveal, setReveal] = useState<{ rows: RevealRow[]; total: number } | null>(null);
  const [lvl, setLvl] = useState<Record<string, number>>({});
  const [checks, setChecks] = useState<Set<number>>(new Set());
  const [split] = useSplit(c);
  const names = { a: p1, b: p2 };

  const rows = useMemo(
    () =>
      RUBRIC.map((r, i) => {
        if (r.group !== "pi" || !c.pis[i]) return { ...r, code: undefined as string | undefined };
        return { ...r, code: c.pis[i], label: piTitle(c.pis[i]) };
      }),
    [c],
  );

  const live = (cue: LiveCue) => {
    if (cue.sticker) sfx("sticker");
    if (cue.kind === "write") sfx("scribble");
  };
  const present = () => {
    setQuestions(c.questions.slice(0, 2)); // the judge packet's two questions, at every level
    setPhase("present");
  };
  // the script grader fills the form in; you can still change any line
  const finished = (r: RoundResult) => {
    setResult(r);
    setLvl(Object.fromEntries(rows.map((row) => [row.id, levelOf(r.grade.rows[row.id]?.score ?? 0, row.max)])));
    // the clipboard reveal shows the form as the rules leave it (never-heard indicators capped, a silent partner capped)
    const cov = new Set(r.grade.covered);
    const both = r.grade.stats.answered.a && r.grade.stats.answered.b;
    const rr: RevealRow[] = rows.map((row) => {
      const g = r.grade.rows[row.id]?.score ?? 0;
      const cap = row.code && !cov.has(row.code) ? 0 : row.id === "overall" && !both ? 1 : 3;
      const lv = Math.min(levelOf(g, row.max), cap);
      return { id: row.id, label: row.label, score: levelOf(g, row.max) === lv ? g : bandMid(lv, row.max), max: row.max, group: row.group };
    });
    const tot = rr.reduce((s, x) => s + x.score, 0);
    setReveal({ rows: rr, total: tot });
    award(XP.courtRound + Math.round(tot * 0.4), "Role-play round");
    trackDocket("court");
    setPhase("score");
  };

  const covered = new Set(result?.grade.covered ?? []);
  const bothAnswered = !!result && result.grade.stats.answered.a && result.grade.stats.answered.b;

  // the judge's form, with the rules applied
  const capOf = (r: (typeof rows)[number]) => {
    if (r.code && !covered.has(r.code)) return 0; // never heard: Novice at best
    if (r.id === "overall" && !bothAnswered) return 1; // a silent partner: Developing at best
    return 3;
  };
  const pts = (r: (typeof rows)[number]) => {
    const k = lvl[r.id];
    if (k === undefined) return 0;
    const lv = Math.min(k, capOf(r));
    const g = result?.grade.rows[r.id]?.score;
    // keep the grader's exact number when you agree with its level
    return g !== undefined && levelOf(g, r.max) === lv ? g : bandMid(lv, r.max);
  };
  const total = rows.reduce((s, r) => s + pts(r), 0);
  const done = rows.every((r) => r.id in lvl);

  const step = STEPS.findIndex((s) => s.id === phase);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[14px] font-[800]">{round}</span>
        <ol className="flex gap-1.5">
          {STEPS.map((s, i) => (
            <li key={s.id} className={`rounded-full border-2 border-ink px-2 py-0.5 text-[11.5px] font-[800] ${i === step ? "bg-ink text-cream" : i < step ? "bg-mint" : "bg-white"}`}>
              {s.name}
            </li>
          ))}
        </ol>
      </div>

      {phase === "prep" && (
        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <article className={`${CARD} p-5`}>
            <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[12px] font-bold">{mode === "icdc" ? "Unseen case. No hints." : "Surprise case."} Instructional area: {c.area}</span>
            <h2 className="mt-3 font-display text-[26px] font-[820] leading-tight">{c.title}</h2>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed">{c.role}</p>
            <div className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-ink/80">
              {c.situation.map((s) => (
                <p key={s}>{s}</p>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border-[2.5px] border-ink bg-butter/60 p-3.5 text-[15px] font-semibold leading-relaxed">{c.task}</div>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink/70">{meetingLine(c)}</p>
            <h3 className="mt-5 text-[13.5px] font-[800] text-ink/60">The five indicators</h3>
            <ul className="mt-2 space-y-1.5">
              {c.pis.map((code) => (
                <li key={code} className="text-[14.5px] leading-snug">
                  {piTitle(code)}
                </li>
              ))}
            </ul>
          </article>
          <div className="space-y-4 md:sticky md:top-4 md:self-start">
            <Timer minutes={30} label="Prep time" autoStart onDone={present} />
            <label className={`${CARD} block p-4`}>
              <span className="text-[13.5px] font-[750] text-ink/60">Notes (you turn these in when you finish)</span>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={7} className="mt-2 w-full resize-y rounded-2xl border-[2.5px] border-ink bg-white p-3 text-[14.5px] outline-none focus:bg-mint/20" />
            </label>
            <SplitPlan c={c} names={names} />
            <button onClick={present} className={`${BTN} w-full bg-coral text-cream`}>
              We&apos;re ready. Call us in
            </button>
          </div>
        </div>
      )}

      {(phase === "present" || phase === "questions") && (
        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <div className={`${CARD} p-5`}>
            <LiveRound c={c} names={names} plan={split.pis} questions={questions} choose={(ls) => pickQuestions(c, ls, mode, names)} onPart={(pt) => pt !== "present" && setPhase("questions")} onLive={live} onDone={finished} />
          </div>
          <div className={`${CARD} self-start p-4 text-[13.5px] leading-snug`}>
            <div className="text-[14px] font-[800]">Your plan</div>
            <p className="mt-1 text-ink/70">
              {names[split.open]} opens with the recommendation. {names[split.close]} closes with the first step. {names[split.q1]} takes the judge&apos;s first question.
            </p>
            {notes.trim() && <pre className="mt-3 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-xl border-2 border-ink/20 bg-white p-2 font-sans text-[13px]">{notes}</pre>}
          </div>
        </div>
      )}

      {phase === "score" && reveal && (
        <div className="mb-5">
          <ScoreReveal rows={reveal.rows} total={reveal.total} caseId={c.id} />
        </div>
      )}

      {phase === "score" && (
        <div className={`${CARD} overflow-hidden`}>
          <div className="flex items-center justify-between border-b-[3px] border-ink bg-butter px-5 py-3">
            <span className="text-[15px] font-[800]">The judge&apos;s form, filled in from what you said</span>
            <span className="rounded-full border-[2.5px] border-ink bg-cream px-3 py-0.5 text-[16px] font-[820] tabular-nums">{total} / 100</span>
          </div>
          <ul>
            {rows.map((r) => {
              const cap = capOf(r);
              return (
                <li key={r.id} className="border-b-2 border-ink/10 px-5 py-3 last:border-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[14px] font-[700] leading-snug">{r.label}</span>
                    <span className="shrink-0 text-[13px] font-[800] tabular-nums text-ink/60">
                      {pts(r)}/{r.max}
                    </span>
                  </div>
                  {result?.grade.rows[r.id] && (
                    <div className="mt-1 text-[12.5px] leading-snug text-ink/70">
                      {result.grade.rows[r.id].why}
                      {result.grade.rows[r.id].evidence && (
                        <span className="mt-0.5 block italic text-ink/55">
                          &ldquo;{result.grade.rows[r.id].evidence}&rdquo;
                          {result.grade.rows[r.id].at != null && <span className="not-italic text-ink/40"> — {stamp(result.grade.rows[r.id].at)}</span>}
                        </span>
                      )}
                      {result.grade.rows[r.id].tip && <span className="mt-0.5 block font-[700] text-ink/80">Next time: {result.grade.rows[r.id].tip}</span>}
                    </div>
                  )}
                  {cap < 3 && (
                    <p className="mt-0.5 text-[12px] font-[700] text-coral">{r.code ? "The judge never heard this one, so it can't score above Novice." : "A partner didn't answer a question, so this caps at Developing."}</p>
                  )}
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {BAND_NAMES.map((name, k) => (
                      <button key={name} onClick={() => setLvl((s) => ({ ...s, [r.id]: k }))} className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-[12.5px] font-[750] ${lvl[r.id] === k ? "bg-ink text-cream" : "bg-white"} ${k > cap ? "opacity-40" : ""}`}>
                        {name} <span className="opacity-60">{bandLabel(k, r.max)}</span>
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
          {mode === "icdc" && (
            <div className="border-t-[3px] border-ink bg-white/60 px-5 py-4">
              <div className="text-[14px] font-[800]">Did you stand out? At ICDC, about 20 finalists all cover the indicators.</div>
              <div className="mt-2 space-y-1.5">
                {CHECKS.map((t, i) => (
                  <label key={t} className="flex items-start gap-2 text-[13.5px] leading-snug">
                    <input
                      type="checkbox"
                      checked={checks.has(i)}
                      onChange={() =>
                        setChecks((s) => {
                          const n = new Set(s);
                          if (n.has(i)) n.delete(i);
                          else n.add(i);
                          return n;
                        })
                      }
                      className="mt-0.5 h-4 w-4 accent-[#2b2440]"
                    />
                    {t}
                  </label>
                ))}
              </div>
            </div>
          )}
          <div className="px-5 py-4">
            <button onClick={() => onDone({ rp: total, covered: covered.size, bothAnswered, checks: checks.size })} disabled={!done} className={`${BTN} bg-coral text-cream disabled:opacity-40`}>
              {done ? "Hand the form to the judge" : `Score every line (${Object.keys(lvl).length}/${rows.length})`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
