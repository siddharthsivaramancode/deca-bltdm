import type { PracticeCase } from "../data/cases";
import { has, norm } from "./text";

/* What makes an answer about THIS case and not any case: the company, the people in it, its
   dollar figures and dates, and the words of the dispute itself. A judge hears "we'd get it in
   writing" as a definition; "CORNER SLICE should put the $38,000 savings plan in a signed
   agreement before the drivers switch in 30 days" as an application. */

export interface CaseEntities {
  company: string[];
  stakeholders: string[];
  money: string[];
  numbers: string[];
  timelines: string[];
  dispute: string[];
}

const STOP = new Set(
  "about above after again against because before being below between both could does doing during each from further having here into itself just more most other over same should some such than that their theirs them then there these they this those through under until very what when where which while whom will with would your yours also make made many much only said says still want wants been were have has had the and for are but not you all any can her his its our out who why how new one two may own way".split(" "),
);
const PEOPLE = [
  "owner", "owners", "manager", "managers", "employee", "employees", "staff", "worker", "workers", "driver", "drivers", "customer", "customers", "client", "clients",
  "supplier", "suppliers", "vendor", "vendors", "contractor", "contractors", "franchisee", "franchisees", "board", "shareholders", "investors", "community",
  "parents", "students", "patients", "tenants", "landlord", "regulators", "union", "members", "guests", "shoppers", "users", "buyers", "partners", "director", "president", "officer", "team", "stylists", "groomers", "technicians", "pilots",
];
const UNITS = "(?:days?|weeks?|months?|years?|hours?|quarters?|minutes?)";
const NUMWORD = "(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|sixty|ninety)";

const digits = (s: string) => s.replace(/[$,]/g, "").replace(/\.0+$/, "");

export function extractEntities(c: PracticeCase): CaseEntities {
  const text = [c.role, ...c.situation, c.task].join(" ");
  const n = norm(text);

  // the company: its full name and its distinctive words ("corner slice", "slice")
  const name = c.title.toLowerCase();
  const company = [name, ...name.split(/\s+/).filter((w) => w.length > 3 && !["company", "group", "inc", "store", "stores", "services", "shop"].includes(w))];
  for (let k = 2; k < name.split(" ").length; k++) company.push(name.split(" ").slice(0, k).join(" "));

  // the people: role words that appear in the case, plus the judge's and your own titles
  const stakeholders = [...new Set([...PEOPLE.filter((p) => has(n, p)), c.judge.toLowerCase()])];

  const money = [...new Set((text.match(/\$\d[\d,.]*(?:\s?(?:million|billion|thousand|k))?/gi) ?? []).map((m) => digits(m.toLowerCase())))];
  const numbers = [...new Set((text.match(/\b\d[\d,.]*%?/g) ?? []).map(digits).filter((x) => x.length >= 2 || x.endsWith("%")))];
  const spans: string[] = n.match(new RegExp(`\\b${NUMWORD} ${UNITS}\\b`, "g")) ?? [];
  const dates: string[] = n.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december|next quarter|this quarter|next year|holiday season|summer|winter)\b/g) ?? [];
  const timelines = [...new Set([...spans, ...dates])];

  // the dispute: the case's most repeated content words
  const freq = new Map<string, number>();
  for (const w of n.split(" ")) if (w.length >= 5 && !STOP.has(w) && !company.includes(w) && !PEOPLE.includes(w) && !/\d/.test(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const dispute = [...freq.entries()].filter(([, k]) => k >= 2).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([w]) => w);

  return { company: [...new Set(company)], stakeholders, money, numbers, timelines, dispute };
}

/** How firmly a stretch of talk is grounded in the case (0–4), and what it was grounded with. */
export function grounding(text: string, e: CaseEntities): { points: number; found: string[] } {
  const t = norm(text);
  const tnum = t.replace(/\$/g, " ");
  const found: string[] = [];
  let pts = 0;
  const co = e.company.find((w) => has(t, w));
  if (co) {
    pts += 1;
    found.push(co.toUpperCase());
  }
  const people = e.stakeholders.filter((p) => has(t, p));
  if (people.length) {
    pts += Math.min(1, people.length * 0.5);
    found.push(...people.slice(0, 2));
  }
  const fig = [...e.money, ...e.numbers].find((x) => tnum.includes(` ${x} `) || tnum.includes(` ${x}%`) || tnum.includes(` ${x.replace("%", "")} percent`));
  if (fig) {
    pts += 1.5;
    found.push(fig);
  }
  const when = e.timelines.find((x) => t.includes(` ${x} `));
  if (when) {
    pts += 1;
    found.push(when);
  }
  const words = e.dispute.filter((w) => has(t, w));
  if (words.length) {
    pts += Math.min(1, words.length * 0.5);
    found.push(...words.slice(0, 2));
  }
  return { points: Math.min(4, pts), found };
}
