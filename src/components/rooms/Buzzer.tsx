"use client";

import { WalkShell } from "./WalkShell";
import { BuzzerBoard, DeckChips, judgeSays, useBuzzerMatch } from "./BuzzerShow";

/* The Buzzer Room: a head-to-head game show. You and your partner (or one or two bots) race on the
   same definitions. First buzz locks the others out, a miss hands them a steal. The match logic and
   the podium UI live in BuzzerShow.tsx. */

export function Buzzer() {
  const m = useBuzzerMatch();
  const { s } = m;

  return (
    <WalkShell
      room="buzz"
      variant="buzz"
      says={judgeSays(m)}
      talking={s.phase === "read" && m.w < m.words.length}
      reaction={m.reaction}
      buzzAt={m.buzzAt}
      summon={m.summon}
      onLeave={m.leave}
      hint={
        <div>
          <div className="text-[15px] font-[800]">Walk up to the buzzer podium to play.</div>
          <div className="mt-0.5 text-[13px] leading-snug text-ink/65">
            Words come from the whole BMA exam. Pick a topic first if you like.{m.best > 0 && ` Your best: ${m.best}.`}
          </div>
          <div className="mt-2">
            <DeckChips area={m.area} setArea={m.setArea} />
          </div>
        </div>
      }
    >
      {(_, leave) => <BuzzerBoard m={m} leave={leave} />}
    </WalkShell>
  );
}
