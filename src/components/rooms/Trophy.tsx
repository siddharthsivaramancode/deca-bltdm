"use client";

import { useState } from "react";
import Link from "next/link";
import { useTrophies, type TrophyData, type Weak } from "@/lib/trophies";
import { WalkShell } from "./WalkShell";

const fmtDate = (t?: number) => (t ? new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "");

/** A small line chart: dots joined by a line, a dashed guide at `mark`. */
function Line({ points, color, label, mark }: { points: number[]; color: string; label: string; mark?: number }) {
  const W = 260;
  const H = 110;
  const pad = 14;
  const vs = points.slice(-12);
  const x = (i: number) => (vs.length === 1 ? W / 2 : pad + (i * (W - pad * 2)) / (vs.length - 1));
  const y = (v: number) => H - pad - (Math.min(100, Math.max(0, v)) / 100) * (H - pad * 2);
  return (
    <figure className="rounded-2xl border-[2.5px] border-ink bg-white p-2.5">
      <figcaption className="flex items-baseline justify-between text-[13px] font-[800]">
        {label}
        <span className="text-[12px] font-[700] text-ink/55">{vs.length ? `latest ${vs[vs.length - 1]}` : "nothing yet"}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full" role="img" aria-label={`${label}: ${vs.join(", ") || "no scores yet"}`}>
        {[0, 50, 100].map((g) => (
          <g key={g}>
            <line x1={pad} x2={W - pad} y1={y(g)} y2={y(g)} stroke="#2b2440" strokeOpacity={0.15} strokeWidth={1} />
            <text x={2} y={y(g) + 3} fontSize={8} fill="#2b2440" fillOpacity={0.5}>
              {g}
            </text>
          </g>
        ))}
        {mark !== undefined && <line x1={pad} x2={W - pad} y1={y(mark)} y2={y(mark)} stroke="#e86f5b" strokeWidth={1.5} strokeDasharray="4 3" />}
        {vs.length > 1 && <polyline points={vs.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke="#2b2440" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />}
        {vs.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r={4.5} fill={color} stroke="#2b2440" strokeWidth={2} />
        ))}
      </svg>
    </figure>
  );
}

function TrophyList({ list }: { list: TrophyData["achievements"] }) {
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {list.map((a) => (
          <li key={a.id} className={`flex items-start gap-3 rounded-2xl border-[2.5px] border-ink p-2.5 ${a.earned ? "bg-[#fff3c4] shadow-[0_3px_0_var(--ink)]" : "bg-white/60"}`}>
            <span aria-hidden className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border-[2.5px] border-ink text-[17px]" style={{ background: a.earned ? "#f7c948" : "#d9d5e3" }}>
              {a.earned ? "★" : "?"}
            </span>
            <span className="min-w-0">
              <span className={`block text-[14.5px] font-[820] leading-tight ${a.earned ? "" : "text-ink/55"}`}>{a.name}</span>
              <span className="block text-[13px] leading-snug text-ink/70">{a.how}</span>
              <span className="mt-0.5 block text-[13px] font-[750] text-ink/60">
                {a.earned ? `Won ${fmtDate(a.at)}`.trim() : a.progress ? `Not yet · ${a.progress}` : "Not yet"}
              </span>
            </span>
          </li>
        ))}
    </ul>
  );
}

function Case({ d, leave }: { d: TrophyData; leave: () => void }) {
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[19px] font-[820]">
          Trophy case <span className="text-[14px] font-[750] text-ink/60">{d.earnedCount} of {d.achievements.length} won</span>
        </h2>
        <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">Step back</button>
      </div>
      <TrophyList list={d.achievements} />
      <h3 className="mt-5 text-[17px] font-[820]">
        Milestones <span className="text-[14px] font-[750] text-ink/60">{d.milestonesEarned} of {d.milestones.length} won</span>
      </h3>
      <TrophyList list={d.milestones} />
    </div>
  );
}

function Wall({ d, leave }: { d: TrophyData; leave: () => void }) {
  const p = d.projected;
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[19px] font-[820]">Score wall</h2>
        <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">Step back</button>
      </div>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <Line points={d.exams.map((e) => e.pct)} color="#7fcfb5" label="Exam scores" mark={80} />
        <Line points={d.plays.map((r) => r.total)} color="#f28b82" label="Role-play totals" mark={80} />
      </div>
      <div className="mt-3 rounded-2xl border-[2.5px] border-ink bg-[#fff3c4] p-3 shadow-[0_3px_0_var(--ink)]">
        {p ? (
          <>
            <p className="text-[13px] font-[750] text-ink/65">Projected event total, from your latest of each</p>
            <p className="text-[26px] font-[850] leading-tight">
              {p.total} <span className="text-[15px] font-[750] text-ink/60">out of 300</span>
            </p>
            <p className="text-[12.5px] text-ink/65">
              Exam {p.exam} + 2 × role-play {p.rp} ({p.exam} + {2 * p.rp})
            </p>
          </>
        ) : (
          <p className="text-[14px] font-[700]">
            To project your event total I need one exam and one role-play. Take a <Link href="/test" className="font-bold underline underline-offset-4">test</Link> and run the <Link href="/court" className="font-bold underline underline-offset-4">Courtroom</Link>.
          </p>
        )}
      </div>
      <p className="mt-2 text-[12px] font-semibold text-ink/50">The dashed line is 80. Charts show your last 12 of each.</p>
    </div>
  );
}

function WeakList({ title, items, empty }: { title: string; items: Weak[]; empty: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[14px] font-[820]">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-1 text-[13.5px] text-ink/65">{empty}</p>
      ) : (
        <ul className="mt-1.5 space-y-2">
          {items.map((w) => (
            <li key={w.label} className="rounded-2xl border-[2.5px] border-ink bg-white p-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[14.5px] font-[820] leading-tight">{w.label}</span>
                <span className="shrink-0 text-[12px] font-[750] text-ink/55">{w.note}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {w.links.map((l) => (
                  <Link key={l.href} href={l.href} className="rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 text-[12.5px] font-[780] shadow-[0_2px_0_var(--ink)]">
                    {l.label}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Next({ d, leave }: { d: TrophyData; leave: () => void }) {
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[19px] font-[820]">What to practise next</h2>
        <button onClick={leave} className="text-[13px] font-[750] underline underline-offset-2">Step back</button>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <WeakList
          title="Weakest exam areas"
          items={d.weakAreas}
          empty={
            <>
              No area results yet. A <Link href="/test" className="font-bold underline underline-offset-4">quick test</Link> shows me where you slip.
            </>
          }
        />
        <WeakList
          title="Weakest role-play lines"
          items={d.weakRows}
          empty={
            <>
              No scored runs yet. Do one in the <Link href="/court" className="font-bold underline underline-offset-4">Courtroom</Link> and save it.
            </>
          }
        />
      </div>
    </div>
  );
}

export function Trophy() {
  const d = useTrophies();
  const [spot, setSpot] = useState<string | null>(null);

  const next = d?.weakAreas[0]?.label;
  const LINES: Record<string, string> = {
    none: d?.hasAnything
      ? `Nice to see you. ${d.earnedCount} trophies in the case so far. Look around, or ask me what to do next.`
      : "Welcome to the Trophy Room. Nothing in the case yet, but every exam and role-play you finish will put something here.",
    case: d ? `${d.earnedCount} of ${d.achievements.length} won. The grey ones are waiting for you.` : "Let me polish the glass.",
    wall: d?.projected ? `You're tracking at ${d.projected.total} out of 300 right now.` : "Your scores go up on this wall as you take tests and run the Courtroom.",
    next: next ? `Start with ${next}. That's where you drop the most points.` : "Take a test and I'll tell you exactly where to focus.",
  };
  return (
    <WalkShell
      room="trophy"
      variant="trophy"
      says={<p className="text-[16px] font-[750] leading-snug">{LINES[spot ?? "none"]}</p>}
      onArrive={setSpot}
      onLeave={() => setSpot(null)}
      hint={<p className="text-[15px] font-[800]">Check the trophy case, the score wall, or ask the coach what&apos;s next.</p>}
    >
      {(at, leave) => {
        if (!d) return <p className="text-[14px] font-[700]">One moment…</p>;
        if (at === "case") return <Case d={d} leave={leave} />;
        if (at === "wall") return <Wall d={d} leave={leave} />;
        return <Next d={d} leave={leave} />;
      }}
    </WalkShell>
  );
}
