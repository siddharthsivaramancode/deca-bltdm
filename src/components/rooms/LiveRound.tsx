"use client";

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import type { PracticeCase } from "@/lib/data/cases";
import { piTitle } from "@/lib/data/pis";
import { grade, heardSoFar, type Grade, type Line, type Part, type Who } from "@/lib/grader";
import { hush, isMuted, setMuted, speak, useListener } from "@/lib/speech";
import { sfx } from "@/lib/sfx";
import { send, useTeamEvent, type Seat } from "@/lib/team";
import type { JudgeQ } from "@/lib/judge/brain";
import { aiGrade, warmJudge } from "@/lib/judge/ai";
import { bigJudge, bigWanted } from "@/lib/judge/big";
import { RUBRIC } from "@/lib/data/event";
import { BTN } from "./RoomShell";

/* The fifteen minutes in front of the judge, for real: you talk, it writes down what you say and
   who said it, the indicators light up as the judge would hear them, and when you're finished the
   judge asks two questions out loud. Then the script grader fills in the form from the transcript. */

export interface RoundResult {
  lines: Line[];
  grade: Grade;
  minutes: number;
  /** the questions the judge actually asked, with what each was probing for */
  asked: JudgeQ[];
  /** the AI judge's 0–10 for each answer, when it ran */
  answers?: number[];
  /** the big judge's spoken feedback, when this device runs it */
  verdict?: string;
}

export interface LiveCue {
  kind: "nod" | "brow" | "write";
  sticker?: string;
}

const LEGAL = /\b(liabilit\w*|contract\w*|negligen\w*|law|laws|legal\w*|statute\w*|regulat\w*|ethic\w*|complian\w*|copyright\w*|warrant\w*|tort|duty|consent|privacy|lawsuit|sue|sued|permit\w*|licen[sc]\w*|trademark|discriminat\w*|fiduciary|breach)\b/gi;
const HEDGE = /\b(um+|uh+|i guess|maybe|kind of|sort of|i think maybe)\b/i;
const MS = 15 * 60_000;
const fmt = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export function LiveRound({
  c,
  names,
  plan,
  questions,
  choose,
  onHeard,
  autoStart,
  startAt,
  pair: pairAtStart,
  onJudge,
  onPart,
  onLive,
  onDone,
}: {
  /** skip the start screen (the Courtroom already has a "Start presenting" button) */
  autoStart?: boolean;
  /** a shared start time, so two devices run the same clock */
  startAt?: number;
  /** presenting from two devices: your seat. Your mic is you; your partner's lines arrive from theirs. */
  pair?: Seat | null;
  c: PracticeCase;
  names: Record<Who, string>;
  plan?: Record<string, Who>;
  questions: string[];
  /** the judge picks its questions from what it heard (falls back to `questions`) */
  choose?: (lines: Line[]) => JudgeQ[];
  /** every new line of the presentation, for the judge's live reactions */
  onHeard?: (line: Line, all: Line[]) => void;
  /** what the judge is saying right now, for a speech bubble (null = listening) */
  onJudge?: (text: string | null) => void;
  onPart?: (p: Part) => void;
  /** live listening cues while you talk or type: the judge nods, raises a brow, scribbles, or pops a sticker */
  onLive?: (cue: LiveCue) => void;
  onDone: (r: RoundResult) => void;
}) {
  const [stage, setStage] = useState<"ready" | "talk" | "asking" | "done">("ready");
  const [part, setPart] = useState<Part>("present");
  // once a two-device round starts it stays one, even if the connection blips
  // once a two-device round starts it stays one, even if the connection blips; and a round that
  // started solo becomes a two-device one as soon as your partner connects
  const [pair, setPair] = useState(pairAtStart ?? null);
  if (pairAtStart && pair !== pairAtStart) setPair(pairAtStart);
  const [whoPicked, setWho] = useState<Who>("a");
  const who: Who = pair ?? whoPicked;
  const [lines, setLines] = useState<Line[]>([]);
  const [qs, setQs] = useState<JudgeQ[]>(() => questions.map((text) => ({ text, probe: "scripted", keys: [] })));
  const qsRef = useRef(qs);
  useEffect(() => {
    qsRef.current = qs;
  }, [qs]);
  // the judge hears each new line of the presentation once
  const reacted = useRef(0);
  useEffect(() => {
    if (!onHeard) return;
    for (const l of lines.slice(reacted.current)) if (l.part === "present") onHeard(l, lines);
    reacted.current = lines.length;
  }, [lines, onHeard]);
  // cheap live signals: new legal terms, numbers, hedging, a long ramble, and silence
  const cue = useEffectEvent((c: LiveCue) => onLive?.(c));
  const sig = useRef({ terms: new Set<string>(), nums: false, last: 0, active: 0, hedged: 0, rambled: 0 });
  const linesRef = useRef<Line[]>([]);
  useEffect(() => {
    linesRef.current = lines;
  }, [lines]);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [typed, setTyped] = useState("");
  const [manual, setManual] = useState<Set<string>>(new Set());
  const [micOn, setMicOn] = useState(true);
  const [muted, setMute] = useState(isMuted);
  const box = useRef<HTMLDivElement>(null);
  const live = useRef({ who, part, startedAt });
  useEffect(() => {
    live.current = { who, part, startedAt };
  }, [who, part, startedAt]);

  const put = (l: Line) => setLines((ls) => [...ls, l].sort((x, y) => x.at - y.at));
  const add = useCallback(
    (text: string) => {
      const l = live.current;
      const line: Line = { who: l.who, part: l.part, text, at: Date.now() - l.startedAt };
      setLines((ls) => [...ls, line]);
      if (pair) send("round:line", line);
    },
    [pair],
  );
  const mic = useListener(add);
  const liveText = `${mic.interim ?? ""} ${typed}`.trim();
  useEffect(() => {
    if (!onLive || stage !== "talk" || !liveText) return;
    const g = sig.current;
    const t = Date.now();
    g.active = t;
    if (t - g.last < 2200) return;
    const fresh = [...liveText.matchAll(LEGAL)].map((m) => m[0].toLowerCase()).filter((w) => !g.terms.has(w));
    const hasNum = /\d/.test(liveText);
    if (fresh.length) {
      fresh.forEach((w) => g.terms.add(w));
      g.last = t;
      cue({ kind: "nod", sticker: g.terms.size % 2 ? "Good point" : "Yes, that's it" });
    } else if (hasNum && !g.nums) {
      g.nums = true;
      g.last = t;
      cue({ kind: "write", sticker: "!" });
    } else if (HEDGE.test(liveText) && t - g.hedged > 20_000) {
      g.hedged = t;
      g.last = t;
      cue({ kind: "brow", sticker: "Be sure" });
    } else if (liveText.length > 240 && t - g.rambled > 25_000) {
      g.rambled = t;
      g.last = t;
      cue(g.terms.size ? { kind: "write" } : { kind: "brow", sticker: "Cite the law" });
    }
  }, [liveText, stage, onLive]);
  // a long silence while it's your turn to talk
  useEffect(() => {
    if (!onLive || stage !== "talk") return;
    sig.current.active = Date.now();
    const id = setInterval(() => {
      const g = sig.current;
      if (Date.now() - g.active > 14_000) {
        g.active = Date.now();
        cue({ kind: "brow", sticker: "Go on..." });
      }
    }, 2000);
    return () => clearInterval(id);
  }, [stage, part, onLive]);

  // the mic is on whenever it's your turn to talk (never while the judge speaks); this survives
  // React mounting things twice in development, which used to kill it at the start
  const wantMic = stage === "talk" && micOn;
  const { start: micStart, stop: micStop } = mic;
  useEffect(() => {
    if (!wantMic) return;
    micStart();
    return () => micStop();
  }, [wantMic, micStart, micStop]);

  const heard = useMemo(() => new Set([...heardSoFar(c, lines), ...manual]), [c, lines, manual]);
  const left = startedAt ? MS - (now - startedAt) : MS;

  // keys 1 and 2 hand the floor to a partner (unless you're typing)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (pair || (e.target instanceof HTMLElement && e.target.closest("input, textarea"))) return;
      if (e.key === "1") setWho("a");
      if (e.key === "2") setWho("b");
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [pair]);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [lines, mic.interim]);

  const ended = useRef(false);
  const finish = useCallback(
    async (fromPartner = false) => {
      if (ended.current) return;
      ended.current = true;
      if (pair && !fromPartner) send("round:go", { kind: "finish" });
      hush();
      sfx("gavel");
      onJudge?.("Thank you both for your work today.");
      setStage("done");
      const minutes = (Date.now() - live.current.startedAt) / 60000;
      const ls = linesRef.current;
      const local = grade(c, ls, { minutes, plan });
      // ticks you made by hand count as covered for the cap rules, even if the mic missed them
      local.covered = [...new Set([...local.covered, ...manual])];

      // The AI judge (a DECA-trained model running on this device) scores the indicators and the
      // answers. If it can't run here, the script grade already in hand fills the form instead.
      let final = local;
      let answers: number[] | undefined;
      try {
        onJudge?.("Thank you both. Give me a moment to fill in my form.");
        const r = await Promise.race([
          aiGrade(c, ls, local, qsRef.current.map((q) => q.text)),
          new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), 60_000)),
        ]);
        final = { ...r.grade, covered: [...new Set([...r.grade.covered, ...manual])] };
        answers = r.answers;
      } catch {
        // no model on this device (or it timed out): keep the script grade
      }
      // the big judge, if this device downloaded it: solution, competencies, overall, and the verdict
      let verdict: string | undefined;
      if (bigWanted()) {
        try {
          onJudge?.("One more moment while I write up my feedback.");
          const qsText = qsRef.current.map((q) => q.text);
          const b = await Promise.race([
            bigJudge(c, ls, final, qsText, names),
            new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), 120_000)),
          ]);
          const rows = { ...final.rows, ...b.rows };
          final = { ...final, rows, total: RUBRIC.reduce((t, r) => t + (rows[r.id]?.score ?? 0), 0) };
          verdict = b.verdict || undefined;
          // your partner sees the same form, even if their device can't run the big judge
          if (pair) send("round:big", { rows, total: final.total, verdict, answers });
        } catch {
          // keep the small model's form
        }
      }
      onDone({ lines: ls, grade: final, minutes, asked: qsRef.current, answers, verdict });
    },
    [c, plan, manual, onDone, onJudge, pair, names],
  );

  const tick = useEffectEvent(() => {
    const t = Date.now();
    setNow(t);
    if (t - startedAt >= MS) finish();
  });
  useEffect(() => {
    if (stage !== "talk" && stage !== "asking") return;
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [stage]);

  // the judge opens the meeting, like the case says, then the floor is yours
  const begin = async () => {
    warmJudge();
    const t = startAt ?? Date.now();
    setStartedAt(t);
    setNow(t);
    setStage("asking");
    sfx("door");
    setTimeout(() => sfx("gavel"), 500);
    const hello = `Hello, thank you both for coming in. I'm the ${c.judge}. I'd like to hear your ideas.`;
    onJudge?.(hello);
    await speak(hello);
    onJudge?.(null);
    setStage("talk");
  };

  const started = useRef(false);
  useEffect(() => {
    if (!autoStart || started.current) return;
    started.current = true;
    begin(); // start the clock as soon as the round opens
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, []);

  const ask = async (i: number, fromPartner = false, given?: JudgeQ[]) => {
    let list = given ?? qsRef.current;
    // the first question is when the judge decides what to ask, from everything said so far
    if (i === 0 && !given && choose) {
      try {
        const picked = choose(linesRef.current);
        if (picked.length) list = picked;
      } catch {
        // keep the case's own questions
      }
    }
    qsRef.current = list;
    setQs(list);
    if (pair && !fromPartner) send("round:go", { kind: "ask", i, qs: list });
    const p: Part = i === 0 ? "q1" : "q2";
    setPart(p);
    onPart?.(p);
    sfx("pop");
    setStage("asking"); // the mic turns off while the judge talks
    const text = list[i]?.text ?? "";
    onJudge?.(text);
    await speak(text);
    setStage("talk");
  };
  // your partner's words, their ticks, and their "next" presses
  useTeamEvent<Line>("round:line", (l) => pair && stage !== "ready" && put(l));
  // catching a late partner up on what's been said, and being caught up yourself
  useEffect(() => {
    if (pair) send("round:hello");
  }, [pair]);
  useTeamEvent("round:hello", () => pair && stage !== "ready" && linesRef.current.length && send("round:lines", linesRef.current));
  useTeamEvent<Line[]>("round:lines", (ls) => {
    if (!pair || stage === "ready") return;
    setLines((cur) => {
      const seen = new Set(cur.map((l) => `${l.who}|${l.at}|${l.text}`));
      return [...cur, ...ls.filter((l) => !seen.has(`${l.who}|${l.at}|${l.text}`))].sort((x, y) => x.at - y.at);
    });
  });
  useTeamEvent<string[]>("round:ticks", (codes) => pair && setManual(new Set(codes)));
  useTeamEvent<{ kind: "ask" | "finish"; i?: number; qs?: JudgeQ[] }>("round:go", (m) => {
    if (!pair || stage === "done") return;
    if (m.kind === "ask") ask(m.i ?? 0, true, m.qs);
    else setTimeout(() => finish(true), 600); // let their last words land first
  });

  const next = () => {
    if (part === "present") ask(0);
    else if (part === "q1" && qs.length > 1) ask(1);
    else finish();
  };
  const toggleTick = (code: string) =>
    setManual((s) => {
      const n = new Set(s);
      if (n.has(code)) n.delete(code);
      else n.add(code);
      if (pair) send("round:ticks", [...n]);
      return n;
    });

  const addTyped = () => {
    if (!typed.trim()) return;
    add(typed.trim());
    setTyped("");
  };

  const nameFor = (w: Who) => names[w];
  const color = (w: Who) => (w === "a" ? "bg-butter" : "bg-lilac");

  if (stage === "ready")
    return (
      <div>
        <p className="text-[15px] leading-snug text-ink/75">
          Press start and talk to the judge like it&apos;s the real thing. Your words show up as you speak. Tap a name (or press <b>1</b> / <b>2</b>) whenever you hand over to your partner.
        </p>
        {pair && (
          <p className="mt-2 rounded-xl border-2 border-ink bg-mint px-3 py-2 text-[13px] font-[650]">
            You&apos;re presenting from two devices: each mic writes down its own person. In the same room? Sit apart or wear headphones so one mic doesn&apos;t pick up you both.
          </p>
        )}
        {!mic.supported && (
          <p className="mt-2 rounded-xl border-2 border-ink bg-blush px-3 py-2 text-[13px] font-[650]">
            This browser can&apos;t turn speech into text. Use Chrome or Edge for that; here you can type the key lines you said, and tick indicators by hand.
          </p>
        )}
        <button onClick={() => begin()} className={`${BTN} mt-4 bg-coral text-cream`}>
          Start presenting (15:00)
        </button>
      </div>
    );

  if (stage === "done")
    return (
      <div className="py-8 text-center">
        <div className="text-[15px] font-[800]">The judge is filling in the form…</div>
        <p className="mt-1 text-[13px] text-ink/60">Reading your transcript against the rubric.</p>
      </div>
    );

  const q = part === "present" ? null : qs[part === "q1" ? 0 : 1]?.text;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(["a", "b"] as const).map((w, i) => (
            <button
              key={w}
              onClick={() => setWho(w)}
              disabled={!!pair}
              aria-pressed={who === w}
              className={`rounded-full border-[2.5px] border-ink px-3 py-1 text-[13.5px] font-[800] transition-transform ${who === w ? `${color(w)} -translate-y-0.5 shadow-[0_3px_0_var(--ink)]` : "bg-white opacity-60"}`}
            >
              {who === w && <span className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-coral align-middle" />}
              {nameFor(w)} {pair ? (w === pair ? <span className="text-[11px] opacity-60">(your mic)</span> : null) : <span className="text-[11px] opacity-50">{i + 1}</span>}
            </button>
          ))}
        </div>
        <span className="flex items-center gap-1.5">
        <button
          onClick={() => {
            setMuted(!muted);
            setMute(!muted);
          }}
          aria-pressed={muted}
          className="rounded-full border-2 border-ink bg-white px-2.5 py-1 text-[12.5px] font-[800]"
        >
          {muted ? "Judge muted" : "Mute judge"}
        </button>
        <span className={`rounded-full border-[2.5px] border-ink px-3 py-1 text-[15px] font-[820] tabular-nums ${left < 120_000 ? "bg-coral text-cream" : "bg-white"}`}>{fmt(left)}</span>
        </span>
      </div>

      {q && (
        <div className="mt-3 rounded-2xl border-[2.5px] border-ink bg-blush p-3">
          <div className="text-[12px] font-bold text-ink/55">The judge asks ({part === "q1" ? "1" : "2"} of {qs.length})</div>
          <p className="text-[15.5px] font-[800] leading-snug">&ldquo;{q}&rdquo;</p>
        </div>
      )}

      {part === "present" && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {c.pis.map((code) => {
            const on = heard.has(code);
            return (
              <li key={code}>
                <button
                  onClick={() => toggleTick(code)}
                  title="Lights up when the judge would hear it. Tap to tick by hand."
                  className={`rounded-xl border-2 border-ink px-2 py-1 text-left text-[12px] font-[700] leading-tight ${on ? "bg-mint" : "bg-white"}`}
                >
                  {on ? "✓ " : ""}
                  {piTitle(code)}
                  {plan?.[code] && <span className="ml-1 text-ink/45">({nameFor(plan[code])})</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div ref={box} className="mt-3 max-h-40 min-h-16 overflow-y-auto rounded-2xl border-[2.5px] border-ink bg-white p-2.5 text-[13.5px] leading-snug">
        {lines.length === 0 && !mic.interim && <p className="text-ink/40">{stage === "asking" ? "The judge is speaking…" : mic.listening ? "Listening… start talking." : "Your words will appear here."}</p>}
        {lines.map((l, i) => (
          <p key={i} className="mb-1">
            <span className={`mr-1.5 rounded-md border border-ink/30 px-1 text-[11px] font-[800] ${color(l.who)}`}>{nameFor(l.who)}</span>
            {l.text}
          </p>
        ))}
        {mic.interim && <p className="italic text-ink/45">{mic.interim}</p>}
      </div>

      {(pair || !mic.supported || mic.error || !mic.listening) && (
        <div className="mt-2 flex gap-2">
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTyped()}
            placeholder={`${nameFor(who)} said…`}
            className="flex-1 rounded-xl border-2 border-ink px-2.5 py-1.5 text-[14px] outline-none focus:bg-mint/20"
          />
          <button onClick={addTyped} className="rounded-xl border-2 border-ink bg-cream px-3 text-[13px] font-[800]">
            Add
          </button>
        </div>
      )}
      {pair && <p className="mt-1.5 text-[12px] text-ink/55">Two devices: your partner&apos;s words come from their mic. Same room? Sit apart or use headphones.</p>}
      {mic.error === "busy" && (
        <p className="mt-1.5 text-[12.5px] font-[700] text-coral">
          Another tab or app is using speech-to-text (Chrome only lets one tab listen at a time), so type your lines for now.{" "}
          <button onClick={() => micStart()} className="underline underline-offset-2">
            Try the mic again
          </button>
        </p>
      )}
      {mic.error === "blocked" && <p className="mt-1.5 text-[12.5px] font-[700] text-coral">The microphone is blocked. Allow it in the address bar to talk, or type instead.</p>}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {mic.supported && !mic.error ? (
          <button onClick={() => setMicOn((on) => !on)} disabled={stage === "asking"} className="text-[13px] font-[800] underline underline-offset-2 disabled:opacity-40">
            {stage === "asking" ? "The judge is speaking…" : micOn ? "Pause the mic" : "Resume the mic"}
          </button>
        ) : (
          <span />
        )}
        <button onClick={next} disabled={stage === "asking"} className={`${BTN} bg-coral py-2 text-[15px] text-cream disabled:opacity-50`}>
          {part === "present" ? "We're finished. Your questions?" : part === "q1" && qs.length > 1 ? "Answered. Next question" : "Answered. That's all"}
        </button>
      </div>
    </div>
  );
}
