import { PRACTICE_CASES } from "@/lib/data/cases";
import { grade, type Line, type Who } from "@/lib/grader";

/* POST /api/grade: the Courtroom judge's form.
   The browser sends the case id, the timestamped transcript, the minutes used and the split plan;
   this checks the input and returns the script grader's form. Fully deterministic: no API keys,
   no environment variables, no network calls. The same transcript always gets the same score. */

const MAX_LINES = 400;
const MAX_LINE_CHARS = 4000;
const MAX_TOTAL_CHARS = 80_000;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isWho = (v: unknown): v is Who => v === "a" || v === "b";
const isPart = (v: unknown): v is Line["part"] => v === "present" || v === "q1" || v === "q2";

function readLines(value: unknown): Line[] | null {
  if (!Array.isArray(value) || value.length > MAX_LINES) return null;
  const lines: Line[] = [];
  let chars = 0;
  for (const item of value) {
    if (!isRecord(item)) return null;
    const { who, text, at, part } = item;
    if (!isWho(who) || !isPart(part) || typeof text !== "string" || !Number.isFinite(at)) return null;
    const clean = text.trim().slice(0, MAX_LINE_CHARS);
    if (!clean) continue;
    chars += clean.length;
    if (chars > MAX_TOTAL_CHARS) return null;
    lines.push({ who, text: clean, at: Math.max(0, Math.round(at as number)), part });
  }
  return lines;
}

function readPlan(value: unknown): Record<string, Who> | undefined {
  if (!isRecord(value)) return undefined;
  const plan: Record<string, Who> = {};
  for (const [code, who] of Object.entries(value)) if (isWho(who)) plan[code] = who;
  return plan;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "The request body was not valid JSON." }, { status: 400 });
  }
  if (!isRecord(body)) return Response.json({ ok: false, error: "Expected a JSON object." }, { status: 400 });

  const c = PRACTICE_CASES.find((x) => x.id === body.caseId);
  if (!c) return Response.json({ ok: false, error: "Unknown case id." }, { status: 400 });

  const lines = readLines(body.lines);
  if (!lines) return Response.json({ ok: false, error: "The transcript was missing or too large." }, { status: 400 });

  const minutes = typeof body.minutes === "number" && Number.isFinite(body.minutes) ? Math.max(0, Math.min(60, body.minutes)) : 0;
  const plan = readPlan(body.plan);

  try {
    return Response.json({ ok: true, source: "script", grade: grade(c, lines, { minutes, plan }) });
  } catch (e) {
    return Response.json({ ok: false, error: `Grading failed: ${e instanceof Error ? e.message : "unknown error"}` }, { status: 500 });
  }
}
