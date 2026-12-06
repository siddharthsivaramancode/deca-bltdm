"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bean } from "./Bean";
import { COLORS, loadProfile, saveProfile, type Profile } from "@/lib/profile";

const LEVELS: { id: Profile["level"]; label: string }[] = [
  { id: "district", label: "District" },
  { id: "association", label: "State" },
  { id: "icdc", label: "ICDC" },
];

const STEPS = ["name", "partner", "look"] as const;

export function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [partner, setPartner] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [level, setLevel] = useState<Profile["level"]>("district");
  const [leaving, setLeaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // editing an existing profile: start filled in
  useEffect(() => {
    const p = loadProfile();
    if (p) {
      /* eslint-disable react-hooks/set-state-in-effect -- one-time fill from storage */
      setName(p.name);
      setPartner(p.partner);
      setColor(p.color);
      setLevel(p.level);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => input.current?.focus(), 350);
    return () => clearTimeout(t);
  }, [step]);

  const canNext = step === 0 ? name.trim().length > 0 : true;
  const partnerColor = COLORS[(COLORS.indexOf(color) + 3) % COLORS.length];

  const next = () => {
    if (!canNext) return;
    if (step < STEPS.length - 1) return setStep(step + 1);
    saveProfile({ name: name.trim(), partner: partner.trim(), color, level });
    sessionStorage.removeItem("verdict.lastRoom");
    setLeaving(true);
    setTimeout(() => router.push("/world"), 850);
  };

  const prompts = [
    { q: "Who's on the case?", sub: "Your first name is plenty." },
    { q: `Nice to meet you, ${name.trim() || "friend"}. Who's your partner?`, sub: "BLTDM is a team event. You can add them later." },
    { q: "Pick your look.", sub: "And tell us where you're competing next." },
  ];

  return (
    <main className="world-sky relative grid min-h-[100svh] place-items-center overflow-hidden px-5 py-10">
      <div aria-hidden className="paper-grain pointer-events-none absolute inset-0" />

      <div className="relative w-full max-w-lg">
        {/* the characters */}
        <div className="mb-2 flex items-end justify-center gap-1">
          <motion.div layout transition={{ type: "spring", stiffness: 300, damping: 20 }}>
            <Bean color={color} size={step === 2 ? 118 : 96} wave={step === 0} />
          </motion.div>
          <AnimatePresence>
            {step >= 1 && (
              <motion.div
                initial={{ x: 60, opacity: 0, rotate: 10 }}
                animate={{ x: 0, opacity: 1, rotate: 0 }}
                exit={{ x: 60, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
              >
                <Bean color={partnerColor} size={step === 2 ? 104 : 88} wave={step === 1} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
          className="rounded-[30px] border-[3px] border-ink bg-cream p-6 shadow-[0_7px_0_var(--ink)] md:p-8"
        >
          <div className="mb-5 flex gap-1.5" aria-hidden>
            {STEPS.map((s, i) => (
              <span key={s} className={`h-2.5 rounded-full border-2 border-ink transition-all ${i <= step ? "w-8 bg-butter" : "w-2.5 bg-white"}`} />
            ))}
          </div>

          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={step}
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            >
              <h1 className="font-display text-[clamp(1.9rem,6vw,2.6rem)] font-[820] leading-[1] tracking-[-0.03em] text-ink [font-stretch:112%]">
                {prompts[step].q}
              </h1>
              <p className="mt-2.5 text-[15px] text-ink/65">{prompts[step].sub}</p>

              {step === 0 && (
                <input
                  ref={input}
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 24))}
                  placeholder="Your name"
                  autoComplete="given-name"
                  aria-label="Your first name"
                  className="mt-6 w-full rounded-2xl border-[3px] border-ink bg-white px-4 py-3.5 text-[18px] font-semibold text-ink outline-none placeholder:text-ink/30 focus:bg-butter/30"
                />
              )}
              {step === 1 && (
                <input
                  ref={input}
                  value={partner}
                  onChange={(e) => setPartner(e.target.value.slice(0, 24))}
                  placeholder="Partner's name"
                  aria-label="Your partner's first name"
                  className="mt-6 w-full rounded-2xl border-[3px] border-ink bg-white px-4 py-3.5 text-[18px] font-semibold text-ink outline-none placeholder:text-ink/30 focus:bg-mint/30"
                />
              )}
              {step === 2 && (
                <div className="mt-6 space-y-6">
                  <div role="radiogroup" aria-label="Your colour" className="flex flex-wrap gap-2.5">
                    {COLORS.map((c) => (
                      <button
                        type="button"
                        role="radio"
                        aria-checked={c === color}
                        aria-label={`Colour ${c}`}
                        key={c}
                        onClick={() => setColor(c)}
                        className={`h-12 w-12 rounded-full border-[3px] border-ink transition-transform ${
                          c === color ? "-translate-y-1 scale-110 shadow-[0_4px_0_var(--ink)]" : "hover:-translate-y-0.5"
                        }`}
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                  <div role="radiogroup" aria-label="Next competition" className="flex gap-2">
                    {LEVELS.map((l) => (
                      <button
                        type="button"
                        role="radio"
                        aria-checked={l.id === level}
                        key={l.id}
                        onClick={() => setLevel(l.id)}
                        className={`flex-1 rounded-2xl border-[3px] border-ink py-2.5 text-[15px] font-[750] text-ink transition-transform ${
                          l.id === level ? "bg-lilac shadow-[0_4px_0_var(--ink)] -translate-y-0.5" : "bg-white"
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-7 flex items-center justify-between gap-3">
            {step > 0 ? (
              <button type="button" onClick={() => setStep(step - 1)} className="rounded-full px-3 py-2 text-[15px] font-semibold text-ink/60 hover:text-ink">
                Back
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-3">
              {step === 1 && !partner && (
                <button type="button" onClick={next} className="text-[14px] font-semibold text-ink/55 underline underline-offset-4 hover:text-ink">
                  Solo for now
                </button>
              )}
              <button
                type="submit"
                disabled={!canNext}
                className="rounded-full border-[3px] border-ink bg-coral px-6 py-3 text-[16px] font-[750] text-cream shadow-[0_5px_0_var(--ink)] transition-transform enabled:hover:-translate-y-0.5 enabled:active:translate-y-1 enabled:active:shadow-none disabled:opacity-40"
              >
                {step === STEPS.length - 1 ? "Walk in" : "Next"}
              </button>
            </div>
          </div>
        </form>
      </div>

      <AnimatePresence>
        {leaving && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center bg-butter"
            initial={{ clipPath: "circle(0% at 50% 50%)" }}
            animate={{ clipPath: "circle(150% at 50% 50%)" }}
            transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          >
            <motion.p
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="font-display text-[clamp(2rem,7vw,4rem)] font-[820] tracking-[-0.03em] text-ink"
            >
              Opening the doors…
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
