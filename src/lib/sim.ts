// A pretend field of other teams, so a practice run can be ranked the way a real round is.
// Scores are random draws around typical levels for each stage; they are not real data.

export interface Entry {
  name: string;
  exam: number;
  rp: number; // role-play out of 100
  total: number; // exam + 2 × role-play, out of 300
  you?: boolean;
}

const TEAMS = [
  "Harbor High", "Maple Ridge", "Eastview", "Lincoln North", "Cedar Park", "Westlake", "Bayside", "Summit Prep",
  "Riverside", "Oak Hollow", "Granite Bay", "Pine Crest", "Lakeshore", "Northgate", "Valley View", "Brookfield",
  "Silver Creek", "Fairmont", "Highland", "Kingston", "Mesa Verde", "Stonebridge", "Clearwater", "Ashford",
];

function gauss(mean: number, sd: number) {
  const u = 1 - Math.random();
  const v = Math.random();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const clamp = (x: number, lo: number, hi: number) => Math.round(Math.min(hi, Math.max(lo, x)));

/** `n` rival teams, plus you, ranked best first. */
export function field(n: number, exam: [number, number], rp: [number, number], you: { exam: number; rp: number }): Entry[] {
  const names = [...TEAMS].sort(() => Math.random() - 0.5).slice(0, n);
  const rivals = names.map((name): Entry => {
    const e = clamp(gauss(exam[0], exam[1]), 30, 99);
    const r = clamp(gauss(rp[0], rp[1]), 35, 99);
    return { name, exam: e, rp: r, total: e + 2 * r };
  });
  const me: Entry = { name: "You", exam: you.exam, rp: you.rp, total: you.exam + 2 * you.rp, you: true };
  return [...rivals, me].sort((a, b) => b.total - a.total || (a.you ? -1 : 1));
}

export const placeOf = (list: Entry[]) => list.findIndex((e) => e.you) + 1;
