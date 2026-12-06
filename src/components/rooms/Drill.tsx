"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { buildDrill, drillSize, type ExamQ } from "@/lib/data/exam";
import { AREAS } from "@/lib/data/vocab";
import type { InstructionalAreaId } from "@/lib/types";
import { BTN } from "./RoomShell";
import { WalkShell } from "./WalkShell";
import type { Reaction } from "./JudgeStage";

/* The Drill Hall: walk up to the drill stand and the coach fires ten questions at you, one area
   at a time or mixed the way the exam mixes them. Every answer gets the reason straight away. */

const SET = 10;
const LETTERS = ["A", "B", "C", "D"];
const BESTS = "verdict.drill.v1";
type Topic = InstructionalAreaId | "mix";
type Phase = "intro" | "go" | "done";
type Best = Partial<Record<Topic, { right: number; total: number; at: number }>>;

const TOPICS: { id: Topic; name: string }[] = [
  { id: "mix", name: "Mixed like the exam" },
  ...(Object.keys(AREAS) as InstructionalAreaId[]).filter((a) => drillSize(a) >= SET).map((a) => ({ id: a, name: AREAS[a].name })),
];

const CHEERS = ["Nice. That's it.", "Yes! Next one.", "Clean. Keep going.", "That's the one."];

export function Drill() {
  const [topic, setTopic] = useState<Topic>("mix");
  const [phase, setPhase] = useState<Phase>("intro");
  const [set, setSet] = useState<ExamQ[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [log, setLog] = useState<{ q: ExamQ; ok: boolean; ms: number }[]>([]);
  const [shownAt, setShownAt] = useState(0);
  const [reaction, setReaction] = useState<Reaction>(null);
  const [bests, setBests] = useState<Best>({});

  const q = set[i];
  const right = log.filter((l) => l.ok).length;
  const topicName = TOPICS.find((t) => t.id === topic)?.name ?? "";

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved bests once
      setBests(JSON.parse(localStorage.getItem(BESTS) ?? "{}"));
    } catch {}
  }, []);

  const start = useCallback(() => {
    setSet(buildDrill(topic, "association", SET));
    setI(0);
    setPicked(null);
    setLog([]);
    setReaction(null);
    setShownAt(performance.now());
    setPhase("go");
  }, [topic]);

  const reset = useCallback(() => {
    setPhase("intro");
    setPicked(null);
    setReaction(null);
  }, []);

  const choose = useCallback(
    (k: number) => {
      if (!q || picked !== null) return;
      const ok = k === q.answer;
      setPicked(k);
      setLog((l) => [...l, { q, ok, ms: performance.now() - shownAt }]);
      setReaction({ kind: ok ? "yes" : "no", at: performance.now() });
    },
    [q, picked, shownAt],
  );

  const next = useCallback(() => {
    if (picked === null) return;
    if (i + 1 >= set.length) {
      const total = set.length;
      const got = log.filter((l) => l.ok).length;
      const prev = bests[topic];
      if (!prev || got / total > prev.right / prev.total) {
        const nb = { ...bests, [topic]: { right: got, total, at: Date.now() } };
        setBests(nb);
        localStorage.setItem(BESTS, JSON.stringify(nb));
      }
      setPhase("done");
    } else {
      setI(i + 1);
      setShownAt(performance.now());
    }
    setPicked(null);
    setReaction(null);
  }, [picked, i, set.length, log, bests, topic]);

  // 1–4 answers, Enter moves on
  useEffect(() => {
    if (phase !== "go") return;
    const key = (e: KeyboardEvent) => {
      const n = ["1", "2", "3", "4"].indexOf(e.key);
      if (n >= 0 && picked === null) choose(n);
      else if (e.key === "Enter" && picked !== null) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [phase, picked, choose, next]);

  const says =
    phase === "intro" ? (
      <p className="text-[16px] font-[750] leading-snug">Step up to the drill stand. Ten quick ones, and I&apos;ll tell you why after every answer.</p>
    ) : phase === "go" ? (
      picked === null ? (
        <p className="text-[16px] font-[750] leading-snug">
          {i === 0 ? "Clock's running. " : ""}
          {q ? AREAS[q.area].name : ""}, question {i + 1} of {set.length}. Go!
        </p>
      ) : (
        <p className="text-[16px] font-[750] leading-snug">{picked === q?.answer ? CHEERS[i % CHEERS.length] : `Not quite. It's ${LETTERS[q?.answer ?? 0]}.`}</p>
      )
    ) : (
      <p className="text-[16px] font-[750] leading-snug">
        {right >= 8 ? "That's judge-ready. Same time tomorrow." : right >= 5 ? "Solid. Read the reasons on the ones you missed." : "Every miss is a rule you know now. Run it back."}
      </p>
    );

  const secs = log.length ? Math.round(log.reduce((s, l) => s + l.ms, 0) / log.length / 1000) : 0;

  return (
    <WalkShell
      room="drill"
      variant="drill"
      says={says}
      talking={phase === "go" && picked === null}
      reaction={reaction}
      onArrive={start}
      onLeave={reset}
      hint={
        <>
          <p className="text-[15px] font-[800]">Pick a topic, then walk to the drill stand.</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TOPICS.map((t) => {
              const b = bests[t.id];
              return (
                <button
                  key={t.id}
                  onClick={() => setTopic(t.id)}
                  className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-[12.5px] font-[750] ${topic === t.id ? "bg-ink text-cream" : "bg-white"}`}
                >
                  {t.name}
                  {b && <span className="ml-1 opacity-60">{b.right}/{b.total}</span>}
                </button>
              );
            })}
          </div>
        </>
      }
    >
      {(_, leave) =>
        phase === "go" && q ? (
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1" aria-hidden>
                {set.map((_, k) => (
                  <span
                    key={k}
                    className={`h-2 w-5 rounded-full border-2 border-ink ${k < log.length ? (log[k].ok ? "bg-mint" : "bg-blush") : k === i ? "bg-butter" : "bg-white"}`}
                  />
                ))}
              </div>
              <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">
                Step away
              </button>
            </div>
            <span className="mt-3 inline-block rounded-full border-2 border-ink px-2 py-0.5 text-[12px] font-bold" style={{ background: AREAS[q.area].color }}>
              {AREAS[q.area].name}
            </span>
            <h2 className="mt-2 text-[17px] font-[750] leading-snug md:text-[19px]">{q.stem}</h2>
            <ul className="mt-3 space-y-2">
              {q.choices.map((c, k) => {
                const state = picked === null ? "idle" : k === q.answer ? "right" : k === picked ? "wrong" : "dim";
                return (
                  <li key={k}>
                    <motion.button
                      onClick={() => choose(k)}
                      disabled={picked !== null}
                      animate={state === "wrong" ? { x: [0, -8, 8, -5, 5, 0] } : state === "right" ? { scale: [1, 1.03, 1] } : {}}
                      transition={{ duration: 0.4 }}
                      className={`flex w-full items-center gap-3 rounded-2xl border-[2.5px] border-ink p-2.5 text-left text-[15px] font-semibold ${
                        state === "idle"
                          ? "bg-white shadow-[0_3px_0_var(--ink)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
                          : state === "right"
                            ? "bg-mint shadow-[0_3px_0_var(--ink)]"
                            : state === "wrong"
                              ? "bg-blush"
                              : "bg-white opacity-50"
                      }`}
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream text-[13px] font-[800]">
                        {state === "right" ? "✓" : state === "wrong" ? "✕" : LETTERS[k]}
                      </span>
                      {c}
                    </motion.button>
                  </li>
                );
              })}
            </ul>
            <AnimatePresence>
              {picked !== null && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="overflow-hidden">
                  <p className="mt-3 rounded-2xl border-2 border-dashed border-ink/30 bg-white/60 p-3 text-[14.5px] leading-relaxed text-ink/80">{q.why}</p>
                  <div className="mt-3 flex justify-end">
                    <button onClick={next} className={`${BTN} bg-coral text-cream`}>
                      {i + 1 >= set.length ? "See how you did" : "Next question"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : phase === "done" ? (
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <div className="text-[13px] font-bold text-ink/55">{topicName}</div>
                <div className="font-display text-[56px] font-[820] leading-none tabular-nums">
                  {right}/{set.length}
                </div>
              </div>
              <div className="text-right text-[13px] font-semibold text-ink/60">
                about {secs}s a question
                {bests[topic] && (
                  <div>
                    best {bests[topic]!.right}/{bests[topic]!.total}
                  </div>
                )}
              </div>
            </div>
            {log.some((l) => !l.ok) && (
              <div className="mt-3 space-y-2">
                <div className="text-[13px] font-[800]">Worth a second look</div>
                {log
                  .filter((l) => !l.ok)
                  .map((l) => (
                    <div key={l.q.id} className="rounded-2xl border-2 border-ink bg-white p-2.5 text-[13.5px]">
                      <div className="font-[750]">{l.q.choices[l.q.answer]}</div>
                      <div className="text-ink/65">{l.q.why}</div>
                    </div>
                  ))}
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={start} className={`${BTN} bg-butter`}>
                Run it again
              </button>
              <button onClick={leave} className={`${BTN} bg-white`}>
                Step away
              </button>
            </div>
          </div>
        ) : null
      }
    </WalkShell>
  );
}
