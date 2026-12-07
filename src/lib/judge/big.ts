"use client";

import { useEffect, useState } from "react";
import type { MLCEngine } from "@mlc-ai/web-llm";
import type { PracticeCase } from "../data/cases";
import { RUBRIC } from "../data/event";
import { piTitle } from "../data/pis";
import type { Grade, Line, RowGrade } from "../grader";
import { norm } from "../grader/text";

/* The big judge (optional). A 3-billion-parameter open model (Qwen2.5 3B Instruct) that the
   person chooses to download once (~2 GB, kept in the browser's storage). It runs on the
   laptop's graphics card through WebGPU: nothing is sent anywhere, no account, no key.

   After the small model has scored the indicators, the big judge reads the whole transcript
   with the case and the 2026 form, scores the solution, career competencies and overall
   impression, and writes the judge's spoken feedback. It must quote what you said for every
   score; a score whose quote isn't really in the transcript is thrown out, and the small
   model's or the script's score stays. */

const MODEL_F16 = "Qwen2.5-3B-Instruct-q4f16_1-MLC";
const MODEL_F32 = "Qwen2.5-3B-Instruct-q4f32_1-MLC";
const FLAG = "verdict-bigjudge"; // not a "verdict." key: the download lives on this device only
export const BIG_SIZE = "about 2 GB";

type State = { status: "off" | "unsupported" | "downloading" | "ready" | "error"; progress: number; text: string };
let state: State = { status: "off", progress: 0, text: "" };
const subs = new Set<() => void>();
const set = (s: Partial<State>) => {
  state = { ...state, ...s };
  subs.forEach((f) => f());
};

let engine: Promise<MLCEngine> | null = null;

export async function bigSupported(): Promise<boolean> {
  if (typeof navigator === "undefined" || !("gpu" in navigator)) return false;
  try {
    const a = await (navigator as Navigator & { gpu: { requestAdapter(): Promise<unknown> } }).gpu.requestAdapter();
    return !!a;
  } catch {
    return false;
  }
}
async function hasF16() {
  try {
    const gpu = (navigator as Navigator & { gpu: { requestAdapter(): Promise<{ features: Set<string> } | null> } }).gpu;
    const a = await gpu.requestAdapter();
    return !!a?.features.has("shader-f16");
  } catch {
    return false;
  }
}

/** Download (first time) and start the big judge. Safe to call more than once. */
export function startBig(): Promise<MLCEngine> {
  if (engine) return engine;
  engine = (async () => {
    if (!(await bigSupported())) {
      set({ status: "unsupported", text: "This browser or device can't run the big judge (it needs WebGPU, e.g. Chrome on a recent laptop)." });
      throw new Error("unsupported");
    }
    set({ status: "downloading", progress: 0, text: "Starting…" });
    const { CreateMLCEngine } = await import("@mlc-ai/web-llm");
    const e = await CreateMLCEngine((await hasF16()) ? MODEL_F16 : MODEL_F32, {
      initProgressCallback: (r) => set({ progress: r.progress, text: r.text }),
    });
    localStorage.setItem(FLAG, "on");
    set({ status: "ready", progress: 1, text: "Ready" });
    return e;
  })().catch((err) => {
    engine = null;
    if (state.status !== "unsupported") set({ status: "error", text: "The download didn't finish. Check your connection and try again." });
    throw err;
  });
  return engine;
}

export const bigWanted = () => typeof window !== "undefined" && localStorage.getItem(FLAG) === "on";
export function turnOffBig() {
  localStorage.removeItem(FLAG);
  engine?.then((e) => e.unload()).catch(() => undefined);
  engine = null;
  set({ status: "off", progress: 0, text: "" });
}

export function useBigJudge() {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    subs.add(f);
    // chosen before on this device: load it from storage in the background
    if (bigWanted() && state.status === "off") startBig().catch(() => undefined);
    return () => {
      subs.delete(f);
    };
  }, []);
  return state;
}

/* ---------------- judging ---------------- */

const ROWS = RUBRIC.filter((r) => r.group !== "pi");
const GUIDE: Record<string, string> = {
  unique: "Solution is unique (0-8): original ideas aimed at this case, not generic advice.",
  practical: "Solution is practical (0-8): who does it, by when, what it costs, in clear steps.",
  effective: "Solution is effective (0-8): fixes the actual problem; says how success is measured and who benefits.",
  critical: "Critical thinking (0-6): names the real problem, weighs options and risks.",
  communication: "Communication (0-6): clear opening and close, organized, easy to follow.",
  decision: "Decision making (0-6): commits to a recommendation and gives the reason.",
  overall: "Overall impression (0-8): both partners contribute, answers the judge's questions, professional.",
};

export interface BigResult {
  rows: Record<string, RowGrade>;
  verdict: string;
}

function transcript(lines: Line[], names: Record<string, string>) {
  const tag = { present: "", q1: "[answering question 1] ", q2: "[answering question 2] " } as const;
  return lines
    .filter((l) => l.text.trim())
    .map((l) => `${names[l.who] ?? l.who}: ${tag[l.part]}${l.text.trim()}`)
    .join("\n")
    .split(/\s+/)
    .slice(-2600)
    .join(" ");
}

/** Score the non-indicator rows and write the verdict. Rows without a real quote are dropped. */
export async function bigJudge(c: PracticeCase, lines: Line[], g: Grade, questions: string[], names: Record<string, string>): Promise<BigResult> {
  const e = await startBig();
  const pis = c.pis.map((code, k) => `${k + 1}. ${piTitle(code) || code} — scored ${g.rows[`pi${k + 1}`]?.score ?? 0}/10`).join("\n");
  const sys =
    "You are an experienced DECA Business Law and Ethics Team Decision Making judge. You score strictly and fairly using the official form, " +
    "and you only give credit for what the students actually said. Reply with JSON only.";
  const user = `CASE: ${c.title}
The team plays: ${c.role}
Situation: ${c.situation.join(" ")}
Task: ${c.task}
Judge's questions: 1) ${questions[0] ?? ""} 2) ${questions[1] ?? ""}

Performance indicators (already scored):
${pis}

Score these rows:
${ROWS.map((r) => `- ${r.id}: ${GUIDE[r.id]}`).join("\n")}

TRANSCRIPT:
${transcript(lines, names)}

Return JSON exactly like:
{"rows": {"unique": {"score": 0, "quote": "exact words copied from the transcript", "feedback": "one sentence: what earned it and what would raise it"}, ...one entry for each row id above...},
 "verdict": "3-4 sentences, spoken to the team as the judge at the end of the meeting: the strongest part, the single most valuable fix, and how it would do at ${c.level === "icdc" ? "ICDC" : c.level === "state" ? "State" : "Districts"}."}`;

  const res = await e.chat.completions.create({
    messages: [
      { role: "system", content: sys },
      { role: "user", content: user },
    ],
    temperature: 0.2,
    max_tokens: 900,
    response_format: { type: "json_object" },
  });
  const raw = res.choices[0]?.message?.content ?? "{}";
  let data: { rows?: Record<string, { score?: number; quote?: string; feedback?: string }>; verdict?: string } = {};
  try {
    data = JSON.parse(raw);
  } catch {
    data = {};
  }

  const said = norm(lines.map((l) => l.text).join(" "));
  const rows: Record<string, RowGrade> = {};
  for (const r of ROWS) {
    const x = data.rows?.[r.id];
    if (!x || typeof x.score !== "number") continue;
    const q = (x.quote ?? "").trim();
    const real = q.length >= 8 && said.includes(norm(q).slice(0, 60));
    if (!real) continue; // no evidence, no score: keep the earlier one
    const at = lines.find((l) => norm(l.text).includes(norm(q).slice(0, 30)))?.at;
    rows[r.id] = { score: Math.max(0, Math.min(r.max, Math.round(x.score))), why: `${(x.feedback ?? "").trim()} "${q}"`.trim(), evidence: q, at, tip: g.rows[r.id]?.tip };
  }
  return { rows, verdict: (data.verdict ?? "").trim() };
}
