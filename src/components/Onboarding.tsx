"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bean } from "./Bean";
import {
  BLAZERS,
  COLORS,
  DEFAULT_LOOK,
  HAT_COLORS,
  NECK_COLORS,
  loadProfile,
  lookOf,
  saveProfile,
  type Look,
  type Profile,
} from "@/lib/profile";

const LEVELS: { id: Profile["level"]; label: string }[] = [
  { id: "district", label: "District" },
  { id: "association", label: "State" },
  { id: "icdc", label: "ICDC" },
];

const STEPS = ["name", "look", "outfit"] as const;

const NECKS: { id: Look["neck"]; label: string }[] = [
  { id: "none", label: "None" },
  { id: "tie", label: "Tie" },
  { id: "bow", label: "Bow tie" },
  { id: "scarf", label: "Scarf" },
];
const GLASSES: { id: Look["glasses"]; label: string }[] = [
  { id: "none", label: "None" },
  { id: "round", label: "Round" },
  { id: "square", label: "Square" },
];
const HATS: { id: Look["hat"]; label: string }[] = [
  { id: "none", label: "None" },
  { id: "cap", label: "Cap" },
  { id: "beanie", label: "Beanie" },
  { id: "tophat", label: "Top hat" },
];

function Swatches({ label, colors, value, onPick, allowNone }: { label: string; colors: string[]; value: string; onPick: (c: string) => void; allowNone?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {allowNone && (
        <button
          type="button"
          role="radio"
          aria-checked={value === "none"}
          aria-label={`${label}: none`}
          onClick={() => onPick("none")}
          className={`h-9 rounded-full border-[3px] border-ink bg-white px-3 text-[13px] font-[750] text-ink ${value === "none" ? "-translate-y-0.5 shadow-[0_3px_0_var(--ink)]" : ""}`}
        >
          None
        </button>
      )}
      {colors.map((c) => (
        <button
          type="button"
          role="radio"
          aria-checked={c === value}
          aria-label={`${label} ${c}`}
          key={c}
          onClick={() => onPick(c)}
          className={`h-9 w-9 rounded-full border-[3px] border-ink transition-transform ${c === value ? "-translate-y-0.5 scale-110 shadow-[0_3px_0_var(--ink)]" : "hover:-translate-y-0.5"}`}
          style={{ background: c }}
        />
      ))}
    </div>
  );
}

function Chips<T extends string>({ label, options, value, onPick }: { label: string; options: { id: T; label: string }[]; value: T; onPick: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          type="button"
          role="radio"
          aria-checked={o.id === value}
          key={o.id}
          onClick={() => onPick(o.id)}
          className={`rounded-full border-[3px] border-ink px-3.5 py-1.5 text-[14px] font-[750] text-ink transition-transform ${
            o.id === value ? "-translate-y-0.5 bg-lilac shadow-[0_3px_0_var(--ink)]" : "bg-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-[750] text-ink/70">{title}</p>
      {children}
    </div>
  );
}

export function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [partner, setPartner] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [level, setLevel] = useState<Profile["level"]>("district");
  const [look, setLook] = useState<Look>(DEFAULT_LOOK);
  const setL = (patch: Partial<Look>) => setLook((l) => ({ ...l, ...patch }));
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
      setLook(lookOf(p.look));
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => input.current?.focus(), 350);
    return () => clearTimeout(t);
  }, [step]);

  const canNext = step === 0 ? name.trim().length > 0 : true;

  const next = () => {
    if (!canNext) return;
    if (step < STEPS.length - 1) return setStep(step + 1);
    saveProfile({ name: name.trim(), partner: partner.trim(), color, level, look });
    sessionStorage.removeItem("verdict.lastRoom");
    setLeaving(true);
    setTimeout(() => router.push("/world"), 850);
  };

  const prompts = [
    { q: "Who's on the case?", sub: "Your first name is plenty." },
    { q: `Nice to meet you, ${name.trim() || "friend"}. Pick your look.`, sub: "And tell us where you're competing next. Invite your partner from the lobby." },
    { q: "Dress for the event.", sub: "Blazer, tie, glasses, the works. You can change it any time." },
  ];

  return (
    <main className="world-sky relative grid min-h-[100svh] place-items-center overflow-hidden px-5 py-10">
      <div aria-hidden className="paper-grain pointer-events-none absolute inset-0" />

      <div className="relative w-full max-w-lg">
        {/* the characters */}
        <div className="mb-2 flex items-end justify-center gap-1">
          <motion.div layout transition={{ type: "spring", stiffness: 300, damping: 20 }}>
            <Bean color={color} look={look} size={step >= 1 ? 118 : 96} wave={step === 0} />
          </motion.div>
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
              {step === 2 && (
                <div className="mt-5 max-h-[42svh] space-y-4 overflow-y-auto pb-1 pr-1">
                  <Row title="Blazer">
                    <Swatches label="Blazer colour" colors={BLAZERS} value={look.blazer} onPick={(c) => setL({ blazer: c })} allowNone />
                  </Row>
                  <Row title="Neckwear">
                    <Chips label="Neckwear" options={NECKS} value={look.neck} onPick={(v) => setL({ neck: v })} />
                    {look.neck !== "none" && (
                      <div className="mt-2">
                        <Swatches label="Neckwear colour" colors={NECK_COLORS} value={look.neckColor} onPick={(c) => setL({ neckColor: c })} />
                      </div>
                    )}
                  </Row>
                  <Row title="Glasses">
                    <Chips label="Glasses" options={GLASSES} value={look.glasses} onPick={(v) => setL({ glasses: v })} />
                  </Row>
                  <Row title="Hat">
                    <Chips label="Hat" options={HATS} value={look.hat} onPick={(v) => setL({ hat: v })} />
                    {look.hat !== "none" && (
                      <div className="mt-2">
                        <Swatches label="Hat colour" colors={HAT_COLORS} value={look.hatColor} onPick={(c) => setL({ hatColor: c })} />
                      </div>
                    )}
                  </Row>
                  <Row title="DECA pin">
                    <Chips
                      label="DECA pin"
                      options={[
                        { id: "on", label: "Wear it" },
                        { id: "off", label: "No pin" },
                      ]}
                      value={look.pin ? "on" : "off"}
                      onPick={(v) => setL({ pin: v === "on" })}
                    />
                  </Row>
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
