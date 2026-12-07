"use client";

import { BIG_SIZE, startBig, turnOffBig, useBigJudge } from "@/lib/judge/big";
import { BTN } from "./RoomShell";

/** The optional big judge: download once on this device, then it writes the judge's feedback. */
export function BigJudgeCard() {
  const s = useBigJudge();
  const pct = Math.round(s.progress * 100);
  return (
    <div className="mt-4 rounded-2xl border-[2.5px] border-ink bg-white/80 p-3.5">
      <div className="text-[15px] font-[820]">
        {s.status === "ready" ? "Big judge is on" : "Want a smarter judge?"}
      </div>
      {s.status === "off" && (
        <>
          <p className="mt-0.5 text-[13.5px] leading-snug text-ink/70">
            Every round is already scored by our DECA-trained judge on this device. The big judge also scores your solution and delivery and talks you through the feedback like a real judge. It&apos;s a one-time download of {BIG_SIZE}, best on Wi-Fi, and needs Chrome on a recent laptop. Free, and nothing leaves your device.
          </p>
          <button onClick={() => startBig().catch(() => undefined)} className={`${BTN} mt-3 bg-butter`}>
            Download the big judge
          </button>
        </>
      )}
      {s.status === "downloading" && (
        <>
          <div className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-cream" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-mint transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1.5 text-[12.5px] text-ink/60">{pct}% · you can keep practising while it downloads</p>
        </>
      )}
      {s.status === "ready" && (
        <p className="mt-0.5 text-[13.5px] leading-snug text-ink/70">
          After each round it scores your solution and delivery and gives spoken feedback.{" "}
          <button onClick={turnOffBig} className="font-bold underline underline-offset-2">
            Turn off
          </button>
        </p>
      )}
      {(s.status === "unsupported" || s.status === "error") && (
        <>
          <p className="mt-0.5 text-[13.5px] leading-snug text-ink/70">{s.text}</p>
          {s.status === "error" && (
            <button onClick={() => startBig().catch(() => undefined)} className={`${BTN} mt-3 bg-butter`}>
              Try again
            </button>
          )}
        </>
      )}
    </div>
  );
}
