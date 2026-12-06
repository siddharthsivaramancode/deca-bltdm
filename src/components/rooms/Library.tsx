"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CURRENT_CASE, PRACTICE_CASES, type PracticeCase } from "@/lib/data/cases";
import { piTitle } from "@/lib/data/pis";
import { loadTests, type TestRun } from "@/lib/progress";
import { DECA_BOOKS, PRACTICE_SHELF, SHELVES, type ShelfLevel } from "@/lib/data/library";
import { BTN } from "./RoomShell";
import { WalkShell } from "./WalkShell";

const ETHICS = [
  ["To tell or not to tell", "https://www.decadirect.org/articles/case-study-of-the-week-to-tell-or-not-to-tell"],
  ["An ethical partnership", "https://www.decadirect.org/articles/case-study-of-the-week-an-ethical-partnership"],
  ["Ethics in supply chain management", "https://www.decadirect.org/articles/case-study-of-the-week-ethics-in-supply-chain-management"],
  ["Does a retailer live up to its promise?", "https://www.decadirect.org/articles/case-study-of-the-week-does-a-retailer-live-up-to-its-promise"],
  ["Credit card ethics in the workplace", "https://decadirect.org/articles/case-study-of-the-week-credit-card-ethics-in-the-workplace"],
  ["Fair and inclusive employee benefits", "https://decadirect.org/articles/case-study-of-the-week-fair-and-inclusive-employee-benefits"],
];

function Spine({ color, h, w, big, small, mark, onClick, label }: { color: string; h: number; w: number; big: string; small: string; mark: string; onClick: () => void; label: string }) {
  return (
    <motion.button
      onClick={onClick}
      aria-label={label}
      whileHover={{ y: -14, rotate: -1.5 }}
      whileTap={{ y: -6 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className="relative flex shrink-0 flex-col items-center justify-between rounded-t-[9px] rounded-b-[3px] border-[3px] border-ink pb-2 pt-2.5 shadow-[inset_-6px_0_0_rgba(0,0,0,0.12)]"
      style={{ background: color, height: h, width: w }}
    >
      <span className="h-2 w-full border-y-[2.5px] border-ink/70" />
      <span className="flex flex-1 items-center gap-0.5 py-2" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
        <span className="font-display text-[19px] font-[820] leading-none tracking-[-0.01em]">{big}</span>
        <span className="text-[10.5px] font-[750] leading-none opacity-70">{small}</span>
      </span>
      <span className="rounded-full border-2 border-ink bg-cream px-1 text-[8.5px] font-[850] leading-tight">{mark}</span>
    </motion.button>
  );
}

const HEIGHTS = [196, 178, 188, 170, 200, 182, 174, 192];

/** One shelf's books, pulled up close once you walk to it. */
function ShelfRow({ level, onDeca, onCase }: { level: ShelfLevel; onDeca: (i: number) => void; onCase: (c: PracticeCase) => void }) {
  const s = SHELVES.find((x) => x.level === level)!;
  const deca = DECA_BOOKS.filter((b) => b.level === level);
  const mine = PRACTICE_SHELF[level].map((id) => PRACTICE_CASES.find((c) => c.id === id)!).filter(Boolean);
  return (
    <div className="overflow-hidden rounded-[14px] border-[3px] border-ink bg-[#6e4329]">
      <div className="flex h-[214px] items-end gap-1.5 overflow-x-auto px-3 pt-4 [scrollbar-width:thin]">
        {deca.map((b, i) => (
          <Spine key={b.pdf} color={s.spines[i % s.spines.length]} h={HEIGHTS[i % HEIGHTS.length] - 8} w={50} big={String(b.year)} small={b.label} mark="DECA" label={`${b.year} ${b.label}`} onClick={() => onDeca(i)} />
        ))}
        <span aria-hidden className="mx-1.5 h-[92px] w-3 shrink-0 rounded-t-[4px] border-[3px] border-ink bg-[#d9a77c]" />
        {mine.map((c, i) => (
          <Spine key={c.id} color={c.color} h={HEIGHTS[(i + 3) % HEIGHTS.length]} w={60} big={c.title} small="" mark="PRACTICE" label={`Practice case: ${c.title}`} onClick={() => onCase(c)} />
        ))}
        <span className="w-2 shrink-0" />
      </div>
      <div className="h-4 border-t-[3px] border-ink bg-[#d9a77c]" />
    </div>
  );
}

export function Library() {
  const [open, setOpen] = useState<PracticeCase | null>(null);
  const [spot, setSpot] = useState<string | null>(null);
  const [book, setBook] = useState<{ level: ShelfLevel; i: number } | null>(null);
  const [tests, setTests] = useState<TestRun[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved test results once
    setTests(loadTests());
  }, []);
  useEffect(() => {
    if (!book) return;
    const row = DECA_BOOKS.filter((b) => b.level === book.level);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBook(null);
      if (e.key === "ArrowRight") setBook({ ...book, i: (book.i + 1) % row.length });
      if (e.key === "ArrowLeft") setBook({ ...book, i: (book.i - 1 + row.length) % row.length });
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [book]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const another = () => {
    const rest = PRACTICE_CASES.filter((c) => c.id !== open?.id);
    setOpen(rest[Math.floor(Math.random() * rest.length)]);
  };
  const bestOf = (mode: TestRun["mode"]) => {
    const t = tests.filter((x) => x.mode === mode);
    return t.length ? Math.max(...t.map((x) => Math.round((x.right / x.total) * 100))) : null;
  };

  const LINES: Record<string, string> = {
    none: "Welcome in! District's on the left, State in the middle, ICDC up top on the right. Walk up to a shelf and pull a book.",
    district: "The District shelf. Every year DECA has posted is here. Pull one and see what they asked.",
    state: "State cases are rarer. DECA only posts a few, so read this one closely.",
    icdc: "The top shelf: ICDC. These are the preliminary cases from internationals.",
    desk: "Need a test? Everything's right here, plus some ethics reading.",
  };
  const intro = <p className="text-[16px] font-[750] leading-snug">{LINES[spot ?? "none"]}</p>;
  return (
    <>
      <WalkShell
        room="library"
        variant="library"
        says={intro}
        onArrive={setSpot}
        onLeave={() => setSpot(null)}
        hint={<p className="text-[15px] font-[800]">Walk up to a bookcase, or ask at the desk for tests.</p>}
      >
        {(at, leave) => {
          if (at === "desk") {
            return (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[19px] font-[820]">The librarian&apos;s desk</h2>
                  <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">Step back</button>
                </div>
                <p className="mt-1 text-[14px] text-ink/65">Tests and extra reading, all in one place.</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {[
                    { name: "Quick test", sub: "25 questions, 22 minutes", href: "/test", best: bestOf("quick"), color: "#9fd6e8" },
                    { name: "Full exam", sub: "100 questions, 90 minutes", href: "/test", best: bestOf("full"), color: "#f7d774" },
                    { name: "Buzzer Room", sub: "Vocab against the judge's clock", href: "/buzz", best: null, color: "#ffb27a" },
                    { name: "Study Nook", sub: "Indicator and vocab flip cards", href: "/learn", best: null, color: "#c4bdf2" },
                  ].map((t) => (
                    <Link key={t.name} href={t.href} className="flex items-center justify-between gap-3 rounded-2xl border-[2.5px] border-ink bg-white p-3 shadow-[0_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5">
                      <span>
                        <span className="block text-[15px] font-[820]">{t.name}</span>
                        <span className="block text-[12.5px] text-ink/65">{t.sub}</span>
                      </span>
                      <span className="rounded-full border-2 border-ink px-2 py-0.5 text-[12px] font-[800]" style={{ background: t.color }}>
                        {t.best !== null ? `Best ${t.best}` : "Go"}
                      </span>
                    </Link>
                  ))}
                </div>
                <a href="https://decadirect.org/compete/exam-prep" target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-between gap-3 rounded-2xl border-[2.5px] border-ink bg-white p-3 text-[14px] font-[800] shadow-[0_3px_0_var(--ink)]">
                  DECA&apos;s own exam prep
                  <span className="text-[12px] text-ink/55">DECA Direct</span>
                </a>
                <h3 className="mt-4 text-[14px] font-[800]">Ethics case studies from DECA Direct</h3>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {ETHICS.map(([t, href]) => (
                    <a key={href} href={href} target="_blank" rel="noreferrer" className="rounded-xl border-2 border-ink bg-white px-3 py-2 text-[13.5px] font-[700]">
                      {t}
                    </a>
                  ))}
                </div>
              </div>
            );
          }
          const level = at as ShelfLevel;
          const shelf = SHELVES.find((x) => x.level === level)!;
          return (
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-[10px] border-[2.5px] border-ink px-3 py-0.5 font-display text-[20px] font-[820] shadow-[0_3px_0_var(--ink)]" style={{ background: shelf.color }}>
                  {shelf.name} shelf
                </span>
                <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">Step back</button>
              </div>
              <p className="mt-2 text-[14px] leading-snug text-ink/70">{shelf.what}</p>
              <div className="mt-3">
                <ShelfRow level={level} onDeca={(i) => setBook({ level, i })} onCase={setOpen} />
              </div>
              <p className="mt-2 text-[12.5px] font-semibold text-ink/55">Every DECA year has its own book. Ours sit after the bookend.</p>
            </div>
          );
        }}
      </WalkShell>

      {/* a DECA year, pulled off the shelf and opened */}
      <AnimatePresence>
        {book && (
          <OpenBook
            level={book.level}
            i={book.i}
            onFlip={(i) => setBook({ ...book, i })}
            onClose={() => setBook(null)}
            onCase={(c) => {
              setBook(null);
              setOpen(c);
            }}
          />
        )}
      </AnimatePresence>

      {/* the reading window */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.article
              key={open.id}
              role="dialog"
              aria-modal
              aria-label={open.title}
              initial={{ y: 60, rotate: -1.5, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] border-[3px] border-ink bg-cream shadow-[0_8px_0_var(--ink)] sm:rounded-[28px]"
            >
              <div className="border-b-[3px] border-ink px-5 py-3.5" style={{ background: open.color }}>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[14px] font-[750] leading-snug">Would you like to practise this one in the Prep Room, or try a totally different case?</p>
                  <button onClick={() => setOpen(null)} aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-cream text-[16px] font-[800]">
                    ×
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/case?case=${open.id}`} onClick={() => localStorage.setItem(CURRENT_CASE, open.id)} className={`${BTN} bg-coral py-2 text-cream`}>
                    Practise it in the Prep Room
                  </Link>
                  <button onClick={another} className={`${BTN} bg-cream py-2`}>
                    Give me a different case
                  </button>
                </div>
              </div>
              <div className="overflow-y-auto px-5 py-6 md:px-8">
                <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[12px] font-bold">Practice case, BLTDM format</span>
                <h3 className="mt-3 font-display text-[30px] font-[820] leading-tight tracking-[-0.02em]">{open.title}</h3>
                <p className="mt-3 text-[16px] font-semibold leading-relaxed">{open.role}</p>
                <div className="mt-4 space-y-3 text-[15.5px] leading-relaxed text-ink/80">
                  {open.situation.map((s) => (
                    <p key={s}>{s}</p>
                  ))}
                </div>
                <div className="mt-5 rounded-2xl border-[2.5px] border-ink bg-butter/60 p-4 text-[15.5px] font-semibold leading-relaxed">{open.task}</div>
                <h4 className="mt-6 text-[14px] font-[800] text-ink/60">The judge will score these five indicators</h4>
                <ul className="mt-2.5 space-y-2">
                  {open.pis.map((code) => (
                    <li key={code} className="flex gap-3 text-[15px] leading-snug">
                      <span className="h-fit shrink-0 rounded-md border-2 border-ink bg-white px-1.5 text-[12px] font-bold">{code}</span>
                      {piTitle(code)}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-[14px] text-ink/60">30 minutes to prepare, 15 minutes with the judge, then follow-up questions.</p>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function OpenBook({ level, i, onFlip, onClose, onCase }: { level: ShelfLevel; i: number; onFlip: (i: number) => void; onClose: () => void; onCase: (c: PracticeCase) => void }) {
  const shelf = SHELVES.find((s) => s.level === level)!;
  const row = DECA_BOOKS.filter((b) => b.level === level);
  const b = row[i];
  const mine = PRACTICE_SHELF[level].map((id) => PRACTICE_CASES.find((c) => c.id === id)!).filter(Boolean);
  const color = shelf.spines[i % shelf.spines.length];
  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.article
        role="dialog"
        aria-modal
        aria-label={`${b.year} ${b.label}`}
        initial={{ y: 80, scaleX: 0.3, opacity: 0 }}
        animate={{ y: 0, scaleX: 1, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-t-[28px] border-[3px] border-ink p-2.5 shadow-[0_8px_0_var(--ink)] sm:rounded-[24px]"
        style={{ background: color }}
      >
        <div className="grid overflow-hidden rounded-[18px] border-[3px] border-ink bg-cream md:grid-cols-2">
          {/* left page: the year */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={b.pdf} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.18 }} className="border-b-[3px] border-dashed border-ink/20 p-5 md:border-b-0 md:border-r-[3px] md:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border-2 border-ink px-2.5 py-0.5 text-[12px] font-bold" style={{ background: shelf.color }}>
                  {shelf.name} shelf
                </span>
                <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full border-[2.5px] border-ink bg-white text-[16px] font-[800] md:hidden">
                  ×
                </button>
              </div>
              <div className="mt-4 font-display text-[64px] font-[820] leading-none tracking-[-0.04em] tabular-nums">{b.year}</div>
              <div className="mt-1 text-[18px] font-[800]">{b.label}</div>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink/80">{b.about ? `${b.about}.` : "No summary on our shelf for this one yet. Open it to read the whole case."}</p>
              <a href={b.pdf} target="_blank" rel="noreferrer" className={`${BTN} mt-5 inline-flex bg-coral text-cream`}>
                Read the {b.year} case
              </a>
              <p className="mt-2 text-[12.5px] leading-snug text-ink/55">DECA owns its cases, so this opens their PDF in a new tab.</p>
              {row.length > 1 && (
                <div className="mt-6 flex items-center gap-2">
                  <button onClick={() => onFlip((i - 1 + row.length) % row.length)} className="rounded-full border-[2.5px] border-ink bg-white px-3 py-1 text-[13px] font-[800] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none" aria-label="Previous year">
                    ←
                  </button>
                  <div className="flex flex-1 flex-wrap gap-1">
                    {row.map((r, k) => (
                      <button
                        key={r.pdf}
                        onClick={() => onFlip(k)}
                        className={`rounded-full border-2 border-ink px-1.5 text-[11.5px] font-[800] tabular-nums ${k === i ? "bg-ink text-cream" : "bg-white"}`}
                      >
                        {r.label.includes("Sample") ? `${r.year}s` : r.year}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => onFlip((i + 1) % row.length)} className="rounded-full border-[2.5px] border-ink bg-white px-3 py-1 text-[13px] font-[800] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none" aria-label="Next year">
                    →
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* right page: what this level is like, and a case to practise */}
          <div className="p-5 md:p-6">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[17px] font-[820]">What wins at {shelf.name}</h3>
              <button onClick={onClose} aria-label="Close" className="hidden h-8 w-8 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-white text-[16px] font-[800] md:grid">
                ×
              </button>
            </div>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink/75">{shelf.what}</p>
            <ul className="mt-3 space-y-2">
              {shelf.tips.map((t) => (
                <li key={t} className="flex gap-2 text-[14.5px] leading-snug">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ink" style={{ background: shelf.color }} />
                  {t}
                </li>
              ))}
            </ul>
            <h4 className="mt-5 text-[14px] font-[800]">Practise one like it</h4>
            <div className="mt-2 space-y-2">
              {mine.map((c) => (
                <button key={c.id} onClick={() => onCase(c)} className="flex w-full items-stretch overflow-hidden rounded-2xl border-[2.5px] border-ink bg-white text-left shadow-[0_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5">
                  <span className="w-3 shrink-0 border-r-[2.5px] border-ink" style={{ background: c.color }} />
                  <span className="p-2.5">
                    <span className="block text-[15px] font-[820]">{c.title}</span>
                    <span className="block text-[13px] leading-snug text-ink/65">{c.hook}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
