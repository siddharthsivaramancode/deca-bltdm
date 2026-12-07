/* Calibration check for the script grader. Run: npx tsx scripts/calibrate-grader.ts
   Gates: generic < 55, definitions-only has every PI <= 7, strong case-grounded 80–92 with
   evidence that is an exact substring of the transcript, and silence scores 0. */
import { caseById } from "../src/lib/data/cases";
import { RUBRIC } from "../src/lib/data/event";
import { grade, stamp, type Line, type Part, type Who } from "../src/lib/grader";

const c = caseById("corner-slice");
type Row = [who: Who, text: string, part?: Part];
const mk = (rows: Row[]): Line[] => rows.map(([who, text, part = "present"], i) => ({ who, text, part, at: i * 34_000 }));

const weak = mk([
  ["a", "Hi. So um we think the business should like do the right thing."],
  ["b", "Yeah, ethics are really important and laws are important too."],
  ["a", "Businesses should follow the law and treat people fairly, you know."],
  ["b", "It's good to make a profit but also be good to employees."],
  ["a", "Basically we think they should think about it carefully."],
  ["b", "So yeah, maybe they could change some things. Thank you."],
  ["a", "Probably it depends on the situation.", "q1"],
  ["b", "Um, maybe they could save money somehow.", "q2"],
]);

const definitions = mk([
  ["a", "Good afternoon. Our first indicator is legal issues: legal liability means a business can be held legally responsible for harm, and legal compliance means following the letter of the law and the spirit of the law."],
  ["b", "Second, an agency relationship is when a principal gives an agent actual authority or apparent authority to act for them, and the principal is liable for the agent's acts within the scope of employment under respondeat superior."],
  ["a", "Third, a legally binding contract needs offer and acceptance, consideration, capacity and a legal purpose, and the statute of frauds says some contracts must be in writing to be enforceable."],
  ["b", "Fourth, factors affecting profit include revenue, costs, the business environment and supply and demand, and the profit margin is what is left after expenses."],
  ["a", "Fifth, business ethics in human resources management means applying a code of ethics and a code of conduct with ethical standards so that recruitment, selection and pay are fair."],
  ["b", "In conclusion, these are the main concepts. Thank you."],
  ["a", "Liability means legal responsibility for harm.", "q1"],
  ["b", "Profit equals revenue minus costs.", "q2"],
]);

const strong = mk([
  ["a", "Good afternoon, and thank you for meeting with us. We recommend that CORNER SLICE PIZZA does not switch its 22 drivers to independent contractors, because the plan creates more legal liability than the $38,000 it might save."],
  ["b", "First, the legal issue. The real issue is worker misclassification: the owner sets the delivery schedule, the shift manager trains the drivers and they wear CORNER SLICE shirts, so under the control test they are still employees, whatever the contractor agreement says."],
  ["a", "That means legal compliance is about the spirit of the law, not just the paperwork, and the risk is back payroll taxes, overtime and fines for all 22 drivers, so we would have the owner review the plan with legal counsel before anything is signed."],
  ["b", "Second, agency. The drivers act as agents of CORNER SLICE when they deliver, so under respondeat superior the business is liable for a driver's accident within the scope of employment, and contractor drivers would still create apparent authority because they wear the shirt."],
  ["a", "To limit that liability, we'd keep the drivers as employees, put a written policy on safe driving in the handbook and confirm the commercial auto insurance covers all three locations within 30 days."],
  ["b", "Third, contracts. A legally binding contract needs offer and acceptance and consideration, but a contractor agreement signed by drivers who rely on steady hourly pay could be challenged, and it doesn't change their status if CORNER SLICE still controls the work."],
  ["a", "So instead of a new contractor agreement, our plan is a signed written contract for a new delivery incentive: drivers who keep on-time delivery above 95% earn a bonus, which gets it in writing and keeps everyone clear on terms."],
  ["b", "Fourth, profit. Delivery is 45% of sales and food and fuel costs rose sharply, so the factors affecting profit here are costs, not payroll status. We compared three options: switching drivers, raising the delivery fee, or cutting costs, and on the other hand switching saves money but risks lawsuits and losing experienced drivers."],
  ["a", "We recommend raising the delivery fee by $1, which on about 300 deliveries a week brings in roughly $15,600 a year, and batching deliveries by zone to cut fuel costs by 10 percent, which together cover most of the $38,000 without the legal risk."],
  ["b", "Fifth, ethics in human resources management. Two drivers rely on the steady hourly pay and several have worked here more than five years, so changing their status to save money would break their trust and hurt morale and retention."],
  ["a", "Our code of conduct should say we treat drivers fairly, so the HR manager will hold a meeting with all 22 drivers next month to explain the fee change and the bonus, and we'll track driver retention and on-time rate every month to measure results."],
  ["b", "To sum up, keep the drivers as employees, raise the fee, batch by zone and add the bonus. The first step is the legal counsel review this week. Thank you, we'd be happy to answer any questions."],
  ["a", "If a contractor driver had an accident, the injured person would likely still sue CORNER SLICE because the driver wears our shirt and follows our schedule, so the business carries the liability either way, which is why we keep them as insured employees.", "q1"],
  ["b", "Besides the fee, we could batch orders by zone and renegotiate our food supplier contract, because both lower costs without changing anyone's status or risking a lawsuit.", "q2"],
]);

const all = (ls: Line[]) => ls.map((l) => l.text).join(" ");
function report(name: string, ls: Line[], minutes: number) {
  const g = grade(c, ls, { minutes });
  const text = all(ls);
  console.log(`\n=== ${name}: ${g.total}/100 ===`);
  for (const r of RUBRIC) {
    const row = g.rows[r.id];
    const ok = !row.evidence || text.includes(row.evidence);
    console.log(`${r.id.padEnd(13)} ${String(row.score).padStart(2)}/${r.max}  ${row.evidence ? `"${row.evidence.slice(0, 70)}…" (${stamp(row.at)})` : "(no quote)"}${ok ? "" : "  !! NOT VERBATIM"}`);
  }
  return g;
}

const gw = report("Generic / weak", weak, 4);
const gd = report("Definitions only", definitions, 6);
const gs = report("Strong, case-grounded", strong, 13);
const ge = grade(c, [], { minutes: 0 });
console.log(`\n=== Silence: ${ge.total}/100 ===`);

const piMax = Math.max(...RUBRIC.filter((r) => r.group === "pi").map((r) => gd.rows[r.id].score));
const verbatim = RUBRIC.every((r) => !gs.rows[r.id].evidence || all(strong).includes(gs.rows[r.id].evidence!));
const gates = [
  ["weak < 55", gw.total < 55],
  ["definitions: every PI <= 7", piMax <= 7],
  ["strong 80–92", gs.total >= 80 && gs.total <= 92],
  ["strong quotes verbatim", verbatim],
  ["silence = 0", ge.total === 0],
] as const;
console.log("\nGates:");
for (const [n, ok] of gates) console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}`);
process.exit(gates.every(([, ok]) => ok) ? 0 : 1);
