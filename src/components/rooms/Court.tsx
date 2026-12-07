"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { BAND_NAMES, RUBRIC, levelOf } from "@/lib/data/event";
import { stamp, type Grade, type Line, type Who } from "@/lib/grader";
import { closing, freshListen, judgeAnswers, pickQuestions, reactTo, type AnswerCheck } from "@/lib/judge/brain";
import { speak } from "@/lib/speech";
import { piTitle } from "@/lib/data/pis";
import { latestExamScore } from "@/lib/progress";
import { useCurrentCase } from "@/lib/useCase";
import { BTN, CARD } from "./RoomShell";
import { WalkShell } from "./WalkShell";
import type { Reaction } from "./JudgeStage";
import { useLevel } from "@/lib/level";
import { send, useNames, usePairSeat, useTeamEvent } from "@/lib/team";
import { LiveRound, type LiveCue, type RoundResult } from "./LiveRound";
import { ScoreReveal, type RevealRow } from "./ScoreReveal";
import { sfx } from "@/lib/sfx";
import { XP, award, trackDocket } from "@/lib/xp";
import { useSplit } from "./SplitPlan";
import { Tournament } from "./Tournament";
import { Finals } from "./Finals";
import { BigJudgeCard } from "./BigJudgeCard";

const GROUP: Record<string, { name: string; color: string }> = {
  pi: { name: "Performance indicators", color: "#f7d774" },
  solution: { name: "Solution", color: "#a6dcc8" },
  competency: { name: "Career competencies", color: "#c4bdf2" },
  overall: { name: "Overall", color: "#f5a9b8" },
};
/** What an "Exemplary" sounds like, line by line. */
const TIP: Record<string, string> = {
  pi: "Say the indicator out loud, explain it in your own words, then tie it to one specific move in your plan.",
  unique: "Bring one idea the judge hasn't heard all day, backed by a real number or example.",
  practical: "Say who does it, by when, and what it costs.",
  effective: "Name the measurable result and how you'll know it worked.",
  critical: "Weigh at least two options out loud before you pick one.",
  communication: "Look at the judge, keep sentences short, and hand off cleanly.",
  decision: "Commit to one recommendation and defend it when pushed.",
  overall: "Open with your answer, close with the ask, and both partners speak.",
};

type Run = { at: number; total: number; scores: Record<string, number>; caseId?: string };
type Phase = "ready" | "present" | "questions" | "score";
const KEY = "verdict.court.v1";

export function Court() {
  const [c, choose] = useCurrentCase();
  const QS = c.questions.slice(0, 2); // a real judge asks two, inside the 15 minutes
  const [phase, setPhase] = useState<Phase>("ready");
  const [judgeLine, setJudgeLine] = useState<string | null>(null);
  const [result, setResult] = useState<RoundResult | null>(null);
  const [split] = useSplit(c);
  const names = useNames();
  const pair = usePairSeat();
  const [startAt, setStartAt] = useState<number | undefined>(undefined);
  const [summon, setSummon] = useState<{ spot: string; at: number } | undefined>(undefined);
  const [talking, setTalking] = useState(true);
  const [reaction, setReaction] = useState<Reaction>(null);
  const [nod, setNod] = useState("");
  const [level] = useLevel();
  const [event, setEvent] = useState<null | "tournament" | "finals">(null);
  // the judge's brain: what it has acknowledged so far, its questions, and its verdict
  const listen = useRef(freshListen());
  const [checks, setChecks] = useState<AnswerCheck[]>([]);
  const [verdict, setVerdict] = useState("");
  const [reveal, setReveal] = useState<{ rows: RevealRow[]; total: number } | null>(null);

  const rows = useMemo(
    () =>
      RUBRIC.map((r, i) => {
        if (r.group !== "pi" || !c.pis[i]) return r;
        const code = c.pis[i];
        const title = piTitle(code);
        return { ...r, label: title ? `${title} (${code})` : code };
      }),
    [c],
  );
  const [scores, setScores] = useState<Record<string, number>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);
  const [saved, setSaved] = useState(false);
  const [exam, setExam] = useState<number | null>(null);
  const total = rows.reduce((s, r) => s + (scores[r.id] ?? 0), 0);
  const scored = rows.filter((r) => r.id in scores).length;
  let last = "";

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved runs and your last exam score once
      setRuns(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
    } catch {}
    setExam(latestExamScore());
  }, []);

  // the judge's mouth moves for a moment whenever they say something new
  const say = () => {
    setTalking(true);
    setTimeout(() => setTalking(false), 1700);
  };
  useEffect(() => {
    const t = setTimeout(() => setTalking(false), 1700);
    return () => clearTimeout(t);
  }, []);

  // while you present, every new line goes through the judge's decision tree: it acknowledges
  // indicators, notes your numbers, frowns at hedging, and at State and ICDC it cuts in
  const heard = useCallback(
    (l: Line, all: Line[]) => {
      const r = reactTo(listen.current, c, all, l, level, names);
      if (r.mood) setReaction({ kind: r.mood, at: performance.now() });
      if (r.say) {
        setNod(r.say);
        setTalking(true);
        setTimeout(() => setTalking(false), 1700);
      }
    },
    [c, level, names],
  );
  // live cues from what you say and how long you pause: nods, a raised brow, scribbling, stickers
  const live = useCallback((cue: LiveCue) => {
    setReaction({ kind: cue.kind, at: performance.now(), sticker: cue.sticker });
    if (cue.sticker) sfx("sticker");
    if (cue.kind === "write") sfx("scribble");
  }, []);
  const pickQs = useCallback((ls: Line[]) => pickQuestions(c, ls, level, names as Record<Who, string>), [c, level, names]);

  const begin = (t?: number) => {
    const at = t ?? Date.now();
    if (pair && t === undefined) send("court:begin", { t: at, caseId: c.id });
    setStartAt(at);
    listen.current = freshListen();
    setChecks([]);
    setVerdict("");
    setNod("");
    setJudgeLine(null);
    setResult(null);
    setReveal(null);
    setPhase("present");
    say();
  };
  // your partner pressed start: same case, same clock, and you walk up to the table
  useTeamEvent<{ t: number; caseId: string }>("court:begin", ({ t, caseId }) => {
    if (phase === "present" || phase === "questions") return;
    if (caseId !== c.id) choose(caseId);
    setSummon({ spot: "table", at: Date.now() });
    begin(t);
  });

  // walked in late? ask if a round is already going; if yours is, tell the late one how to join
  useEffect(() => {
    if (pair) send("court:where");
  }, [pair]);
  // your partner's device ran the big judge: take its fuller form if this one didn't
  useTeamEvent<{ rows: Grade["rows"]; total: number; verdict?: string; answers?: number[] }>("round:big", (p) => {
    if (!p?.rows) return;
    setResult((r) => (r && !r.verdict ? { ...r, grade: { ...r.grade, rows: p.rows, total: p.total }, verdict: p.verdict, answers: p.answers ?? r.answers } : r));
    setScores(Object.fromEntries(rows.map((row) => [row.id, p.rows[row.id]?.score ?? 0])));
    if (p.verdict) {
      setVerdict(p.verdict);
      speak(p.verdict);
    }
  });
  useTeamEvent("court:where", () => {
    if ((phase === "present" || phase === "questions") && startAt) send("court:begin", { t: startAt, caseId: c.id });
  });

  const judge = (line: string | null) => {
    setJudgeLine(line);
    if (line) {
      say();
      setReaction({ kind: "yes", at: performance.now() });
    }
  };
  // the grader's estimate goes straight onto the form; change anything you disagree with
  const finished = (r: RoundResult) => {
    setResult(r);
    const ch = judgeAnswers(c, r.asked, r.lines, r.answers);
    const v = r.verdict || closing(c, r.grade, level, ch);
    setChecks(ch);
    setVerdict(v);
    speak(v);
    setScores(Object.fromEntries(rows.map((row) => [row.id, r.grade.rows[row.id]?.score ?? 0])));
    setSaved(false);
    const rr: RevealRow[] = rows.map((row) => ({ id: row.id, label: row.label, score: r.grade.rows[row.id]?.score ?? 0, max: row.max, group: row.group }));
    const tot = rr.reduce((s, x) => s + x.score, 0);
    setReveal({ rows: rr, total: tot });
    // a finished round is worth XP, with a bonus for how well it went
    award(XP.courtRound + Math.round(tot * 0.4), "Court round");
    trackDocket("court");
    setPhase("score");
  };

  const save = () => {
    const next = [{ at: Date.now(), total, scores, caseId: c.id }, ...runs].slice(0, 20);
    setRuns(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    setSaved(true);
  };
  const weakest = useMemo(() => {
    if (!runs.length) return null;
    let best: { label: string; pct: number } | null = null;
    for (const r of rows) {
      const pct = runs.reduce((s, x) => s + (x.scores[r.id] ?? 0) / r.max, 0) / runs.length;
      if (!best || pct < best.pct) best = { label: r.label, pct };
    }
    return best;
  }, [runs, rows]);

  const said =
    phase === "ready" ? (
      <p className="text-[16px] font-[700] leading-snug">
        Good to meet you both. I&apos;m the {c.judge} at <b>{c.title}</b>. I&apos;m looking forward to hearing your ideas.
      </p>
    ) : phase === "present" || phase === "questions" ? (
      <p className="text-[16px] font-[750] leading-snug">{judgeLine ?? (nod || "I'm listening. Take me through your plan.")}</p>
    ) : (
      <p className="text-[16px] font-[700] leading-snug">{verdict || "Thank you both for your work today. Here is my form, filled in from what you said."}</p>
    );

  return (
    <>
    <WalkShell
      room="court"
      variant="court"
      says={said}
      talking={talking}
      reaction={reaction}
      onLeave={() => setPhase("ready")}
      summon={summon}
      hint={<p className="text-[15px] font-[800]">Walk up to the counsel table when you&apos;re ready to present.</p>}
    >
      {(_, leave) => (
      <div>
      {phase === "ready" && (
        <div>
          <div className="text-[13px] font-bold text-ink/55">Today&apos;s case</div>
          <div className="mt-1 text-[22px] font-[820] leading-tight">{c.title}</div>
          <p className="mt-1.5 text-[15px] leading-snug text-ink/70">{c.task}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button onClick={() => begin()} className={`${BTN} bg-coral text-cream`}>
              {pair ? `Start presenting with ${names[pair === "a" ? "b" : "a"]}` : "Start presenting"}
            </button>
            <Link href="/case" className="text-[14px] font-bold underline underline-offset-4">
              Pick a different case
            </Link>
            <button onClick={leave} className="text-[14px] font-bold underline underline-offset-4">
              Step back
            </button>
          </div>
          <p className="mt-4 text-[13.5px] text-ink/60">Say it out loud, both of you. When you finish, the judge asks the two questions from the judge packet, then scores you.</p>
          <BigJudgeCard />
          {level === "state" ? (
            <div className="mt-4 rounded-2xl border-[2.5px] border-ink bg-mint p-3.5">
              <div className="text-[15px] font-[820]">Training for State?</div>
              <p className="mt-0.5 text-[13.5px] leading-snug text-ink/75">Tournament Day: a surprise case, a section of 10 teams, and if you make the top 2, a fresh finals case with your role-play score reset.</p>
              <button onClick={() => setEvent("tournament")} className={`${BTN} mt-3 bg-cream`}>
                Run a Tournament Day
              </button>
            </div>
          ) : level === "icdc" ? (
            <div className="mt-4 rounded-2xl border-[2.5px] border-ink bg-lilac p-3.5">
              <div className="text-[15px] font-[820]">Training for ICDC?</div>
              <p className="mt-0.5 text-[13.5px] leading-snug text-ink/75">The Finals Simulator: an unseen case, no hints, an expert judge who cuts in and pushes, ranked against 19 finalists.</p>
              <button onClick={() => setEvent("finals")} className={`${BTN} mt-3 bg-cream`}>
                Enter the Finals Simulator
              </button>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border-2 border-dashed border-ink/40 bg-white/60 p-3 text-[13.5px] leading-snug">
              <b>District tip:</b> fill in the coach&apos;s outline in the Prep Room first. Then, as you present, name each indicator out loud so the judge can tick it.
            </div>
          )}
        </div>
      )}

      {(phase === "present" || phase === "questions") && (
        <LiveRound key={startAt} c={c} names={names} pair={pair} startAt={startAt} plan={split.pis} questions={QS} choose={pickQs} onHeard={heard} autoStart onJudge={judge} onPart={(pt) => pt !== "present" && setPhase("questions")} onLive={live} onDone={finished} />
      )}

      {phase === "score" && <p className="text-[15px] font-[750]">Scoring on the judge&apos;s form…</p>}
      </div>
      )}
    </WalkShell>
      {phase === "score" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#f5a9b8] px-4 pb-10 pt-4 text-ink md:px-6">
        <div className="mx-auto max-w-3xl">
        <div className="space-y-5">
          {reveal && <ScoreReveal key={startAt} rows={reveal.rows} total={reveal.total} caseId={c.id} />}
          {verdict && (
            <section className={`${CARD} p-5`}>
              <div className="text-[13px] font-bold text-ink/55">The {c.judge} says</div>
              <p className="mt-1 text-[16px] font-[750] leading-snug">&ldquo;{verdict}&rdquo;</p>
              {checks.length > 0 && (
                <ul className="mt-4 space-y-2.5">
                  {checks.map((ch, i) => (
                    <li key={i} className={`rounded-2xl border-[2.5px] border-ink p-3 ${ch.hit ? "bg-mint" : "bg-white"}`}>
                      <div className="text-[12px] font-bold text-ink/55">Question {i + 1}{ch.q.probe !== "scripted" ? ", picked from what you missed" : ""}</div>
                      <p className="text-[14.5px] font-[800] leading-snug">&ldquo;{ch.q.text}&rdquo;</p>
                      <p className="mt-1 text-[13.5px] leading-snug text-ink/75">{ch.note}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
          <section id="form" className={`${CARD} scroll-mt-4 overflow-hidden`}>
            <div className="flex items-center justify-between border-b-[3px] border-ink bg-butter px-5 py-3.5">
              <span className="text-[15px] font-[800]">Evaluation form</span>
              <motion.span key={total} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="rounded-full border-[2.5px] border-ink bg-cream px-3 py-0.5 text-[16px] font-[820] tabular-nums">
                {total} / 100
              </motion.span>
            </div>
            <ul>
              {rows.map((r) => {
                const head = r.group !== last;
                last = r.group;
                const v = scores[r.id] ?? 0;
                const lvl = r.id in scores ? levelOf(v, r.max) : null;
                const tip = TIP[r.group === "pi" ? "pi" : r.id];
                return (
                  <li key={r.id}>
                    {head && <div className="border-y-2 border-ink/10 bg-ink/[0.03] px-5 py-2 text-[12px] font-bold text-ink/60">{GROUP[r.group].name}</div>}
                    <div className="px-5 py-3">
                      <button onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id} className="flex w-full items-baseline justify-between gap-4 text-left">
                        <span className="text-[14.5px] font-semibold">{r.label}</span>
                        <span className="shrink-0 text-[14px] font-[800] tabular-nums">
                          {v}
                          <span className="text-ink/40">/{r.max}</span>
                        </span>
                      </button>
                      <div className="mt-2 flex gap-1" role="radiogroup" aria-label={`Score for ${r.label}`}>
                        {Array.from({ length: r.max + 1 }).map((_, k) => (
                          <button
                            key={k}
                            role="radio"
                            aria-checked={v === k}
                            aria-label={`${k} points`}
                            onClick={() => {
                              setScores((s) => ({ ...s, [r.id]: k }));
                              setSaved(false);
                            }}
                            className="h-7 flex-1 rounded-md border-2 border-ink transition-transform active:scale-90"
                            style={{ background: r.id in scores && k <= v ? GROUP[r.group].color : "#fff" }}
                          />
                        ))}
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[12px] font-semibold text-ink/55">
                        <span>{lvl !== null ? BAND_NAMES[lvl] : "Not scored yet"}</span>
                        {lvl !== null && lvl < 3 && (
                          <button onClick={() => setOpen(r.id)} className="underline underline-offset-2">
                            How to reach Exemplary
                          </button>
                        )}
                      </div>
                      {result?.grade.rows[r.id] && (
                        <div className="mt-1.5 text-[12.5px] leading-snug text-ink/70">
                          {result.grade.rows[r.id].why}
                          {result.grade.rows[r.id].evidence && (
                            <span className="mt-0.5 block italic text-ink/55">
                              &ldquo;{result.grade.rows[r.id].evidence}&rdquo;
                              {result.grade.rows[r.id].at != null && <span className="not-italic text-ink/40"> — {stamp(result.grade.rows[r.id].at)}</span>}
                            </span>
                          )}
                        </div>
                      )}
                      <AnimatePresence initial={false}>
                        {open === r.id && (
                          <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            <span className="mt-2 block rounded-xl border-2 border-dashed border-ink/25 px-3 py-2 text-[13.5px] leading-snug">{tip}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center justify-between gap-3 border-t-[3px] border-ink px-5 py-4">
              <span className="text-[13px] font-semibold text-ink/60">
                {scored < rows.length ? `${rows.length - scored} lines left to score` : saved ? "Saved. Run it again tomorrow." : "All scored."}
              </span>
              <button onClick={save} disabled={scored < rows.length || saved} className={`${BTN} bg-coral text-cream`}>
                Save this run
              </button>
            </div>
          </section>

          <div className={`${CARD} p-5`}>
            <div className="text-[13px] font-bold text-ink/50">Your event total</div>
            {exam !== null ? (
              <p className="mt-1 text-[15px] leading-snug">
                Your last Test Hall score was <b>{exam}</b>. The presentation counts double, so this run projects to{" "}
                <b className="text-[18px] tabular-nums">{exam + total * 2}</b> out of 300.
              </p>
            ) : (
              <p className="mt-1 text-[15px] leading-snug">
                Take a test in the <Link href="/test" className="font-bold underline underline-offset-4">Test Hall</Link> and your exam score shows up here with this run, as your projected total out of 300.
              </p>
            )}
            {runs.length > 0 && (
              <>
                <div className="mt-4 flex h-16 items-end gap-1.5" aria-label="Totals of your last runs">
                  {[...runs].reverse().map((r) => (
                    <div key={r.at} className="flex-1 rounded-t-md border-2 border-ink bg-blush" style={{ height: `${Math.max(6, r.total)}%` }} title={`${r.total}/100`} />
                  ))}
                </div>
                <p className="mt-3 text-[14px] leading-snug">
                  Best <b>{Math.max(...runs.map((r) => r.total))}</b>, last <b>{runs[0].total}</b>.
                  {weakest && (
                    <>
                      {" "}Weakest line so far: <b>{weakest.label}</b>.
                    </>
                  )}
                </p>
              </>
            )}
            <button onClick={() => setPhase("ready")} className={`${BTN} mt-4 bg-white`}>
              Present again
            </button>
          </div>
        </div>
      </div>
      </div>
      )}
    {event === "tournament" && <Tournament onClose={() => setEvent(null)} />}
    {event === "finals" && <Finals onClose={() => setEvent(null)} />}
    </>
  );
}
