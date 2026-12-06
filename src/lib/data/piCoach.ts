import { OFFICIAL_PIS } from "./pisOfficial";
import { PI_SAY, PI_SAY_GENERIC } from "./pis";
import { PI_COACH_A } from "./piCoachA";
import { PI_COACH_B } from "./piCoachB";

/* Talking points and "listen for" words for every indicator. Hand-written coaching where we have
   it; otherwise words pulled from the indicator itself so the grader still has something to hear. */

export interface PICoach {
  say: string[];
  keys: string[];
}

const STOP = new Set(
  "a an the and or of to in on for with by as at from into its it is are be that this those these their your our about between among affecting affect impact nature concept explain describe discuss identify determine demonstrate use using used role importance types type factors business businesses organization organizations".split(
    " ",
  ),
);

const wordsOf = (s: string) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .split(/[^a-z'-]+/)
    .filter((w) => w.length > 3 && !STOP.has(w));

// hand-written coaching for all 421 BLTDM indicators (tiers 1 and 2)
const EXTRA: Record<string, PICoach> = { ...PI_COACH_A, ...PI_COACH_B };

/** Register more coaching (the big hand-written sets plug in here). */
export function addCoaching(map: Record<string, PICoach>) {
  Object.assign(EXTRA, map);
}

export function coachFor(code: string): PICoach {
  if (EXTRA[code]) return EXTRA[code];
  const pi = OFFICIAL_PIS.find((p) => p.code === code);
  const say = PI_SAY[code] ?? PI_SAY_GENERIC;
  const keys = [...new Set([...wordsOf(pi?.title ?? ""), ...say.flatMap(wordsOf)])].slice(0, 14);
  return { say, keys };
}
