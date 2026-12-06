"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCurrentCase } from "@/lib/useCase";
import { PRACTICE_CASES, meetingLine } from "@/lib/data/cases";
import { piTitle } from "@/lib/data/pis";
import { BTN, CARD } from "./RoomShell";
import { Timer } from "./Timer";
import { WalkShell } from "./WalkShell";
import { CoachOutline } from "./CoachOutline";
import { useLevel } from "@/lib/level";
import { useNames, useShared, useTeam } from "@/lib/team";
import { SplitPlan } from "./SplitPlan";

/* The Prep Room: pick a case off the shelf, sit at the table for your 30 minutes, then walk
   through the door into the Courtroom. */

export function Prep() {
  const router = useRouter();
  const [c, choose] = useCurrentCase();
  const [level] = useLevel();
  const names = useNames();
  const { team, partner } = useTeam();
  // each partner writes their own notes (like the real event); on a team you can read each other's
  const mySeat = team?.seat ?? "a";
  const theirSeat = mySeat === "a" ? "b" : "a";
  const [notes, setNotes] = useShared(`notes.${c.id}.${mySeat}`, "");
  const [theirNotes] = useShared(`notes.${c.id}.${theirSeat}`, "");
  const [timeUp, setTimeUp] = useState(false);
  const [seated, setSeated] = useState(false);
  const [opened, setOpened] = useState(false); // keep the desk (and its clock) alive once you've sat down
  const [spot, setSpot] = useState<string | null>(null);

  // notes written before they were shared
  useEffect(() => {
    const old = localStorage.getItem(`verdict.notes.${c.id}`);
    if (old && !notes) setNotes(old);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per case
  }, [c.id]);

  const sit = () => {
    setOpened(true);
    setSeated(true);
  };

  const LINES: Record<string, string> = {
    none: `Today's case is ${c.title}. Grab a different one from the shelf if you like, then take a seat at the table.`,
    table:
      level === "district"
        ? "Thirty minutes. I've set out an outline for you: one box per indicator. Fill each one in."
        : level === "state"
          ? "Thirty minutes, no outline. At State you only find out the area when you open the packet, so read the whole case before you write anything."
          : "Thirty minutes, no hints. Find the one idea nobody else in the room will have.",
    shelf: "Every practice case we've got. Pick one and I'll set it out on the table.",
    court: "Ready? The judge is waiting through here.",
  };

  return (
    <>
      <WalkShell
        room="prep"
        variant="prep"
        says={<p className="text-[16px] font-[750] leading-snug">{LINES[spot ?? "none"]}</p>}
        onArrive={(id) => {
          setSpot(id);
          if (id === "court") setTimeout(() => router.push("/court"), 700);
        }}
        onLeave={() => setSpot(null)}
        hint={<p className="text-[15px] font-[800]">Sit at the table to prep, or pick a case from the shelf.</p>}
      >
        {(at, leave) =>
          at === "table" ? (
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full border-2 border-ink bg-mint px-2.5 py-0.5 text-[12px] font-bold">On the table</span>
                <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">
                  Stand up
                </button>
              </div>
              <h2 className="mt-2 font-display text-[26px] font-[820] leading-tight">{c.title}</h2>
              <p className="mt-1 text-[14.5px] leading-snug text-ink/70">{c.hook}</p>
              <button onClick={sit} className={`${BTN} mt-4 bg-coral text-cream`}>
                {opened ? "Back to my prep" : "Sit down and start prepping"}
              </button>
            </div>
          ) : at === "shelf" ? (
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[19px] font-[820]">The case shelf</h2>
                <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">
                  Step back
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {PRACTICE_CASES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => choose(p.id)}
                    className={`flex w-full items-stretch overflow-hidden rounded-2xl border-[2.5px] border-ink text-left shadow-[0_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 ${p.id === c.id ? "bg-butter" : "bg-white"}`}
                  >
                    <span className="w-3 shrink-0 border-r-[2.5px] border-ink" style={{ background: p.color }} />
                    <span className="flex-1 p-2.5">
                      <span className="block text-[15px] font-[820]">
                        {p.title}
                        {p.id === c.id && <span className="ml-2 text-[12px] font-[750] text-ink/60">on the table</span>}
                      </span>
                      <span className="block text-[13px] leading-snug text-ink/65">{p.hook}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[15px] font-[800]">Heading into the Courtroom…</p>
          )
        }
      </WalkShell>

      {/* the prep desk, full screen; kept mounted once opened so the clock keeps running */}
      {opened && (
        <div className={`fixed inset-0 z-50 overflow-y-auto bg-[#a6dcc8] px-4 pb-10 pt-4 text-ink md:px-6 ${seated ? "" : "hidden"}`}>
          <div className="mx-auto mb-5 flex max-w-5xl items-center justify-between gap-3">
            <button
              onClick={() => setSeated(false)}
              className="flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-cream py-1.5 pl-2 pr-3.5 text-[14px] font-[750] shadow-[0_3px_0_var(--ink)]"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M14 8H3M7 3.5 2.5 8 7 12.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Stand up
            </button>
            <span className="rounded-full border-[2.5px] border-ink bg-cream px-3 py-1 text-[13px] font-[800]">Prep Room</span>
          </div>
          <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-[1.4fr_1fr]">
            <article className={`${CARD} p-5 md:p-7`}>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full border-2 border-ink bg-mint px-2.5 py-0.5 text-[12px] font-bold">{{ district: "District", state: "State", icdc: "ICDC" }[c.level]} practice case</span>
                <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[12px] font-bold">Instructional area: {c.area}</span>
              </div>
              <h2 className="mt-3 font-display text-[28px] font-[820] leading-tight tracking-[-0.02em]">{c.title}</h2>
              <p className="mt-3 text-[16px] font-semibold leading-relaxed">{c.role}</p>
              <div className="mt-4 space-y-3 text-[15.5px] leading-relaxed text-ink/80">
                {c.situation.map((s) => (
                  <p key={s}>{s}</p>
                ))}
              </div>
              <div className="mt-5 rounded-2xl border-[2.5px] border-ink bg-butter/60 p-4 text-[15.5px] font-semibold leading-relaxed">{c.task}</div>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink/70">{meetingLine(c)}</p>
              <h3 className="mt-6 text-[14px] font-[800] text-ink/60">The judge will score these five indicators</h3>
              <ul className="mt-2.5 space-y-2">
                {c.pis.map((code) => (
                  <li key={code} className="flex gap-3 text-[15px] leading-snug">
                    <span className="h-fit shrink-0 rounded-md border-2 border-ink bg-white px-1.5 text-[12px] font-bold">{code}</span>
                    {piTitle(code)}
                  </li>
                ))}
              </ul>
              {level === "district" && (
                <div className="mt-6">
                  <CoachOutline c={c} />
                </div>
              )}
            </article>

            <div className="space-y-5 md:sticky md:top-6 md:self-start">
              <Timer key={c.id} minutes={30} label={team ? "Prep time (shared with your partner)" : "Prep time"} sync={team ? `prep.${c.id}` : undefined} onDone={() => setTimeUp(true)} />
              <label className={`${CARD} block p-5`}>
                <span className="text-[14px] font-[750] text-ink/60">{team ? `${names[mySeat]}'s notes` : "Your notes (saved on this device)"}</span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={9}
                  placeholder={"Issue → rule → what we recommend\n…"}
                  className="mt-3 w-full resize-y rounded-2xl border-[2.5px] border-ink bg-white p-3 text-[15px] leading-relaxed outline-none placeholder:text-ink/30 focus:bg-mint/20"
                />
              </label>
              {team && (
                <div className={`${CARD} p-5`}>
                  <span className="text-[14px] font-[750] text-ink/60">
                    {names[theirSeat]}&apos;s notes {partner ? "(live)" : "(last saved)"}
                  </span>
                  <p className="mt-2 max-h-56 min-h-12 overflow-y-auto whitespace-pre-wrap rounded-2xl border-2 border-ink/20 bg-white p-3 text-[14px] leading-relaxed">
                    {theirNotes || <span className="text-ink/40">Nothing yet. Their notes show up here as they type.</span>}
                  </p>
                </div>
              )}
              <SplitPlan c={c} names={names} />
              <Link href="/court" className={`${BTN} block bg-coral text-center text-cream ${timeUp ? "animate-bounce" : ""}`}>
                {timeUp ? "Time's up. To the Courtroom" : "Ready? Go to the Courtroom"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
