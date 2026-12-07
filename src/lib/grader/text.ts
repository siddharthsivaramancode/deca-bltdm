/* Text helpers for the grader: normalising, light stemming, phrase matching, and splitting a
   timestamped transcript into sentences that still point back at their exact words. */

export type Who = "a" | "b";
export type Part = "present" | "q1" | "q2";
export interface Line {
  who: Who;
  text: string;
  at: number; // ms from the start of the presentation
  part: Part;
}

/** One sentence of the transcript. `text` is an exact substring of the line it came from. */
export interface Sentence {
  i: number;
  text: string;
  who: Who;
  part: Part;
  at: number;
}

export const norm = (s: string) =>
  ` ${s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/(\d),(\d)/g, "$1$2")
    .replace(/[^a-z0-9$%' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;

/** Crude stemming so "fairly" counts for "fairness" but "contractors" doesn't count as "contract". */
export const stem = (w: string) => {
  for (const suf of ["nesses", "ness", "ities", "ity", "ingly", "ing", "edly", "ed", "ly", "ies", "es", "s"]) if (w.length - suf.length >= 4 && w.endsWith(suf)) return w.slice(0, -suf.length);
  return w;
};

/** Does `phrase` occur in `text`? Single words match by stem, phrases match whole words in order. */
export function has(text: string, phrase: string): boolean {
  const n = typeof text === "string" && text.startsWith(" ") && text.endsWith(" ") ? text : norm(text);
  const p = norm(phrase).trim();
  if (!p) return false;
  if (p.includes(" ") || /[^a-z']/.test(p)) return n.includes(` ${p} `);
  const want = stem(p);
  return n.split(" ").some((w) => w && stem(w) === want);
}

/** The distinct phrases from `list` heard in `text`. */
export const hits = (text: string, list: readonly string[]) => {
  const n = norm(text);
  return [...new Set(list.filter((p) => has(n, p)))];
};
export const count = (text: string, list: readonly string[]) => hits(text, list).length;

export const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
export const cap = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));

/** Split every line into sentences (keeping each one's speaker, part and time). */
export function sentences(lines: Line[]): Sentence[] {
  const out: Sentence[] = [];
  for (const l of lines) {
    const parts = l.text.match(/[^.!?]+[.!?]*/g) ?? [];
    for (const raw of parts) {
      const text = raw.trim();
      if (text) out.push({ i: out.length, text, who: l.who, part: l.part, at: l.at });
    }
  }
  return out;
}

/** "2:34" for a transcript timestamp in milliseconds. */
export const stamp = (ms?: number) => {
  if (ms == null) return "";
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** `"exact words" (1:23)`, trimmed to a readable length on a word boundary. */
export const quote = (s: Sentence | undefined, max = 140) => {
  if (!s) return "";
  const t = s.text.length > max ? `${s.text.slice(0, s.text.lastIndexOf(" ", max))}…` : s.text;
  return `"${t}" (${stamp(s.at)})`;
};
