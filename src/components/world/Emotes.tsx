"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { sfx } from "@/lib/sfx";
import { send, useTeamEvent } from "@/lib/team";

type Kind = "wave" | "highfive" | "clap" | "think";
const EMOTES: { kind: Kind; label: string; says: (n: string) => string; glyph: string }[] = [
  { kind: "wave", label: "Wave", says: (n) => `${n} waves hello`, glyph: "👋" },
  { kind: "highfive", label: "High five", says: (n) => `${n} wants a high five`, glyph: "✋" },
  { kind: "clap", label: "Clap", says: (n) => `${n} claps`, glyph: "👏" },
  { kind: "think", label: "Thinking", says: (n) => `${n} is thinking`, glyph: "🤔" },
];
const HIGH_FIVE_MS = 2000;

interface Bubble {
  id: number;
  kind: Kind;
  text: string;
  mine: boolean;
  both?: boolean;
}

/** Emote buttons for you and your partner. A high five from both of you within 2 seconds gets a cheer. */
export function Emotes({ myName, partnerName, myColor, partnerColor }: { myName: string; partnerName: string; myColor: string; partnerColor: string }) {
  const reduce = useReducedMotion();
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const idRef = useRef(0);
  const lastHF = useRef({ mine: 0, theirs: 0 });

  const show = useCallback((b: Omit<Bubble, "id">) => {
    const id = ++idRef.current;
    setBubbles((l) => [...l.slice(-2), { ...b, id }]);
    setTimeout(() => setBubbles((l) => l.filter((x) => x.id !== id)), b.both ? 2600 : 2000);
  }, []);

  const checkHF = useCallback(() => {
    const { mine, theirs } = lastHF.current;
    if (mine && theirs && Math.abs(mine - theirs) <= HIGH_FIVE_MS) {
      lastHF.current = { mine: 0, theirs: 0 };
      sfx("cheer");
      show({ kind: "highfive", text: "High five!", mine: true, both: true });
    }
  }, [show]);

  useTeamEvent<{ kind: Kind }>("emote", (p) => {
    const e = EMOTES.find((x) => x.kind === p?.kind);
    if (!e) return;
    sfx(e.kind === "clap" ? "pop" : "click");
    show({ kind: e.kind, text: e.says(partnerName), mine: false });
    if (e.kind === "highfive") {
      lastHF.current.theirs = Date.now();
      checkHF();
    }
  });

  const fire = useCallback((kind: Kind) => {
    const e = EMOTES.find((x) => x.kind === kind)!;
    send("emote", { kind, at: Date.now() });
    sfx(kind === "clap" ? "pop" : "click");
    show({ kind, text: e.says(myName), mine: true });
    if (kind === "highfive") {
      lastHF.current.mine = Date.now();
      checkHF();
    }
  }, [show, checkHF, myName]);

  return (
    <>
      <div role="group" aria-label="Emotes" className="pointer-events-auto flex gap-1.5">
        {EMOTES.map((e) => (
          <button
            key={e.kind}
            onClick={() => fire(e.kind)}
            aria-label={e.label}
            title={e.label}
            className="flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-cream px-2.5 py-1 text-[13px] font-[780] text-ink shadow-[0_3px_0_var(--ink)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-y-0.5 active:shadow-none"
          >
            <span aria-hidden className="text-[16px] leading-none">{e.glyph}</span>
            <span className="hidden sm:inline">{e.label}</span>
          </button>
        ))}
      </div>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[38%] z-30 flex flex-col items-center gap-2">
        <AnimatePresence>
          {bubbles.map((b) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: reduce ? 0 : 20, scale: reduce ? 1 : 0.7 }}
              animate={{ opacity: 1, y: 0, scale: b.both && !reduce ? [1, 1.18, 1] : 1 }}
              exit={{ opacity: 0, y: reduce ? 0 : -24 }}
              transition={{ type: "spring", stiffness: 380, damping: 18 }}
              className={`rounded-[20px] border-[2.5px] border-ink px-4 py-2 font-[800] text-ink shadow-[0_4px_0_var(--ink)] ${b.both ? "text-[22px]" : "text-[14px]"}`}
              style={{ background: b.both ? "#f7c948" : "var(--cream)" }}
            >
              {!b.both && <span aria-hidden className="mr-2 inline-block h-3 w-3 rounded-full border-2 border-ink align-middle" style={{ background: b.mine ? myColor : partnerColor }} />}
              {b.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
