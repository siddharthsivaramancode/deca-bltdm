"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { SectionEdge } from "./SectionEdge";

const H2 = "font-display text-[clamp(2.4rem,5.4vw,4.75rem)] font-[800] leading-[0.95] tracking-[-0.035em] [font-stretch:115%] text-ink";
const CARD = "rounded-[28px] border-[3px] border-ink bg-cream shadow-[0_6px_0_var(--ink)]";

/* ---------- Score anatomy: drag the numbers, watch the weight move ---------- */

function Slider({ label, value, onChange, color }: { label: string; value: number; onChange: (v: number) => void; color: string }) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between">
        <span className="text-[15px] font-medium text-ink/75">{label}</span>
        <span className="rounded-lg border-2 border-ink px-2 text-[15px] font-[800] tabular-nums text-ink" style={{ background: color }}>
          {value}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-3 w-full cursor-pointer appearance-none rounded-full border-2 border-ink bg-white accent-[#2b2540]"
      />
    </label>
  );
}

export function ScoreAnatomy() {
  const [a, setA] = useState(72);
  const [b, setB] = useState(64);
  const [p, setP] = useState(81);
  const exam = (a + b) / 2;
  const total = exam + p * 2;

  return (
    <section className="relative bg-cream px-5 py-24 md:px-10 md:py-36">
      <SectionEdge above="#e7defc" />
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_1.05fr] md:gap-20">
        <div>
          <h2 className={H2}>Where your points actually come from.</h2>
          <p className="mt-7 max-w-md text-[18px] leading-relaxed text-ink/75">
            Your two exam scores are averaged. The presentation counts twice. Move the numbers and watch where the weight
            sits: most teams over-study the exam and under-rehearse the case.
          </p>
          <p className="mt-5 max-w-md text-[13px] leading-relaxed text-ink/50">
            Weighting from DECA&apos;s 2026–27 Team Decision Making guidelines. The 2026 sample event describes the
            presentation as one-third of the total; we follow the guidelines until DECA clarifies.
          </p>
        </div>

        <div className={`${CARD} rotate-[0.8deg] p-6 md:p-9`}>
          <div className="space-y-7">
            <Slider label="Partner A, BMA exam" value={a} onChange={setA} color="#f7d774" />
            <Slider label="Partner B, BMA exam" value={b} onChange={setB} color="#a6dcc8" />
            <Slider label="Case presentation" value={p} onChange={setP} color="#f5a9b8" />
          </div>
          <div className="mt-9 border-t-[3px] border-dashed border-ink/15 pt-7">
            <div className="flex items-end justify-between">
              <span className="text-[15px] font-medium text-ink/65">Team total</span>
              <motion.span
                key={Math.round(total)}
                initial={{ scale: 1.12, rotate: -2 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="font-display text-6xl font-[820] tabular-nums tracking-[-0.04em] text-ink [font-stretch:115%]"
              >
                {total.toFixed(1)}
                <span className="ml-1 text-base font-semibold tracking-normal text-ink/45">/ 300</span>
              </motion.span>
            </div>
            <div className="mt-5 flex h-7 w-full gap-1 overflow-hidden rounded-full border-[3px] border-ink bg-white p-0.5">
              <motion.div layout className="rounded-full" style={{ width: `${(exam / 300) * 100}%`, background: "#a6dcc8" }} />
              <motion.div layout className="rounded-full" style={{ width: `${((p * 2) / 300) * 100}%`, background: "#f5a9b8" }} />
            </div>
            <div className="mt-3 flex justify-between text-[13px] font-semibold text-ink/60">
              <span>exam avg {exam.toFixed(1)}</span>
              <span>presentation ×2 = {p * 2}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Judge form: a filled sample evaluation ---------- */

const ROWS: { label: string; group: string; max: number; score: number; note?: string }[] = [
  { group: "Performance indicators", label: "BL:002 Describe the nature of legally binding contracts", max: 10, score: 9, note: "Named offer, acceptance, consideration; tied each to the case." },
  { group: "Performance indicators", label: "BL:069 Identify the basic torts relating to business", max: 10, score: 7, note: "Negligence was right; missed strict product liability." },
  { group: "Performance indicators", label: "EI:125 Recognize and respond to ethical dilemmas", max: 10, score: 8 },
  { group: "Performance indicators", label: "BL:003 Explain types of business ownership", max: 10, score: 9 },
  { group: "Performance indicators", label: "BL:163 Comply with the spirit and intent of laws", max: 10, score: 8 },
  { group: "Solution", label: "Unique", max: 8, score: 6 },
  { group: "Solution", label: "Practical", max: 8, score: 7 },
  { group: "Solution", label: "Effective", max: 8, score: 7 },
  { group: "Career competencies", label: "Critical thinking", max: 6, score: 5 },
  { group: "Career competencies", label: "Communication", max: 6, score: 6 },
  { group: "Career competencies", label: "Decision making", max: 6, score: 5 },
  { group: "Overall", label: "Overall impression", max: 8, score: 7 },
];
const GROUP_COLOR: Record<string, string> = {
  "Performance indicators": "#f7d774",
  Solution: "#a6dcc8",
  "Career competencies": "#c4bdf2",
  Overall: "#f5a9b8",
};

export function JudgeForm() {
  const total = ROWS.reduce((s, r) => s + r.score, 0);
  let lastGroup = "";

  return (
    <section className="relative bg-lilac px-5 py-24 md:px-10 md:py-36">
      <SectionEdge above="var(--cream)" />
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
        <div className="md:sticky md:top-24 md:self-start">
          <h2 className={H2}>Graded on the form the judge holds.</h2>
          <p className="mt-7 max-w-md text-[18px] leading-relaxed text-ink/75">
            Every rehearsal is scored line by line on DECA&apos;s 100-point evaluation form, with the sentence from your own
            transcript that earned or lost each point.
          </p>
          <figure className={`${CARD} relative mt-10 max-w-md -rotate-1 p-5`}>
            <blockquote className="text-[16px] leading-relaxed text-ink">
              &ldquo;Because the order was over $500 and nothing was signed, the statute of frauds makes the verbal deal hard
              to enforce, so we&apos;d put the next one in writing.&rdquo;
            </blockquote>
            <figcaption className="mt-3 text-[12px] font-semibold text-ink/55">your transcript, 06:42, scored under BL:002</figcaption>
            <span className="absolute -bottom-[13px] left-8 h-6 w-6 rotate-45 border-b-[3px] border-r-[3px] border-ink bg-cream" />
          </figure>
        </div>

        <div className={`${CARD} overflow-hidden`}>
          <div className="flex items-center justify-between border-b-[3px] border-ink bg-butter px-6 py-4">
            <span className="text-[15px] font-[750] text-ink">Judge evaluation, sample run</span>
            <span className="rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 text-[12px] font-bold text-ink">BLTDM, district</span>
          </div>
          <ul>
            {ROWS.map((r, i) => {
              const header = r.group !== lastGroup;
              lastGroup = r.group;
              return (
                <li key={r.label}>
                  {header && (
                    <div className="border-y-2 border-ink/10 bg-ink/[0.03] px-6 py-2 text-[12px] font-bold text-ink/60">{r.group}</div>
                  )}
                  <div className="px-6 py-3.5">
                    <div className="flex items-baseline justify-between gap-6">
                      <span className="text-[14.5px] leading-snug text-ink">{r.label}</span>
                      <span className="shrink-0 text-[14px] font-[800] tabular-nums text-ink">
                        {r.score}
                        <span className="font-semibold text-ink/40">/{r.max}</span>
                      </span>
                    </div>
                    <div className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-white">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: GROUP_COLOR[r.group] }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(r.score / r.max) * 100}%` }}
                        viewport={{ once: true, margin: "-10% 0px" }}
                        transition={{ type: "spring", stiffness: 120, damping: 16, delay: i * 0.05 }}
                      />
                    </div>
                    {r.note && <p className="mt-2 text-[13px] leading-snug text-ink/60">{r.note}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex items-baseline justify-between border-t-[3px] border-ink px-6 py-5">
            <span className="text-[15px] font-semibold text-ink/70">Total</span>
            <span className="font-display text-5xl font-[820] tabular-nums tracking-[-0.04em] text-ink [font-stretch:115%]">
              {total}
              <span className="ml-1 text-base font-semibold tracking-normal text-ink/45">/ 100</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Case archive ---------- */

const CASES = [
  { year: 2026, level: "District", note: "Restaurant chain, a kids-eat-free promotion" },
  { year: 2025, level: "District" },
  { year: 2024, level: "ICDC preliminary" },
  { year: 2024, level: "Association" },
  { year: 2024, level: "District" },
  { year: 2023, level: "District" },
  { year: 2022, level: "District" },
  { year: 2021, level: "ICDC preliminary" },
  { year: 2020, level: "District" },
  { year: 2018, level: "District" },
  { year: 2017, level: "District" },
];
const LEVEL_COLOR: Record<string, string> = { District: "#f7d774", Association: "#a6dcc8", "ICDC preliminary": "#f5a9b8" };

export function CaseArchive() {
  return (
    <section className="relative bg-mint px-5 py-24 md:px-10 md:py-36">
      <SectionEdge above="var(--lilac)" />
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className={`${H2} max-w-2xl`}>Eleven real cases. Then as many new ones as you need.</h2>
          <p className="max-w-sm text-[17px] leading-relaxed text-ink/75">
            Practice on DECA&apos;s own past BLTDM events, opened straight from deca.org, then on fresh cases written in the
            same format.
          </p>
        </div>

        <ul className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CASES.map((c, i) => (
            <li key={i}>
              <a
                href="https://www.deca.org/compete/business-law-and-ethics-team-decision-making"
                target="_blank"
                rel="noreferrer"
                className={`${CARD} group flex h-full flex-col justify-between gap-4 p-5 transition-transform hover:-translate-y-1 hover:rotate-[-0.6deg] active:translate-y-0.5`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-display text-4xl font-[820] tabular-nums tracking-[-0.03em] text-ink [font-stretch:115%]">
                    {c.year}
                  </span>
                  <span
                    className="rounded-full border-2 border-ink px-2.5 py-0.5 text-[12px] font-bold text-ink"
                    style={{ background: LEVEL_COLOR[c.level] }}
                  >
                    {c.level}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-3">
                  <span className="text-[14px] leading-snug text-ink/60">{c.note ?? "Business Law & Ethics, team case"}</span>
                  <span className="shrink-0 text-[13px] font-bold text-ink underline decoration-2 underline-offset-4 opacity-60 group-hover:opacity-100">
                    Open on deca.org
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Final call ---------- */

export function FinalCall() {
  return (
    <section className="relative bg-cream px-5 py-28 md:px-10 md:py-40">
      <SectionEdge above="var(--mint)" />
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-[clamp(3rem,9.5vw,9rem)] font-[820] leading-[0.88] tracking-[-0.045em] text-coral [font-stretch:118%] [-webkit-text-stroke:0.04em_var(--ink)] [paint-order:stroke_fill] [text-shadow:0_0.06em_0_var(--ink)]">
          Your case starts in thirty minutes.
        </h2>
        <div className="mt-12 flex flex-col gap-5 sm:flex-row sm:items-center">
          <Link
            href="/start"
            className="group inline-flex items-center gap-4 self-start rounded-full border-[3px] border-ink bg-coral py-2 pl-7 pr-2 text-cream shadow-[0_5px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
          >
            <span className="text-[17px] font-[750]">Start practicing</span>
            <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-cream text-ink transition-transform group-hover:translate-x-0.5">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M1 7h11M8 3l4 4-4 4" stroke="currentColor" strokeWidth="2" />
              </svg>
            </span>
          </Link>
          <span className="text-[15px] text-ink/65">Bring your partner. Team mode averages your exams for you.</span>
        </div>
      </div>
    </section>
  );
}
