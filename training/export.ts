import { writeFileSync } from "fs";
import { PRACTICE_CASES } from "C:/DECA BLTDM/web/src/lib/data/cases";
import { BLTDM_PIS } from "C:/DECA BLTDM/web/src/lib/data/pisOfficial";
import { clustersFor } from "C:/DECA BLTDM/web/src/lib/data/piConceptGraph";

const piInfo = (code: string) => {
  const p = BLTDM_PIS.find((x) => x.code === code);
  const cl = clustersFor(code);
  return { code, title: p?.title ?? code, area: p?.area, ideas: [...new Set(cl.flatMap((c) => c.canonical))].slice(0, 8), elements: cl.flatMap((c) => c.elements).slice(0, 5), remedies: cl.flatMap((c) => c.remedies).slice(0, 3) };
};
const cases = PRACTICE_CASES.map((c) => ({ id: c.id, company: c.title, level: c.level, judge: c.judge, hook: c.hook, role: c.role, situation: c.situation.join(" "), task: c.task, questions: c.questions, pis: c.pis.map(piInfo) }));
writeFileSync("C:/DECA BLTDM/web/training/data/cases.json", JSON.stringify(cases, null, 1));
// extra indicators for generalization: unique BLTDM codes not used by any case, a spread across areas
const used = new Set(PRACTICE_CASES.flatMap((c) => c.pis));
const seen = new Set<string>();
const pool = BLTDM_PIS.filter((p) => !used.has(p.code) && !seen.has(p.code) && seen.add(p.code));
// deterministic spread: every k-th
const k = Math.max(1, Math.floor(pool.length / 160));
const extra = pool.filter((_, i) => i % k === 0).slice(0, 160).map((p) => piInfo(p.code));
writeFileSync("C:/DECA BLTDM/web/training/data/extra_pis.json", JSON.stringify(extra, null, 1));
console.log(cases.length, "cases;", extra.length, "extra PIs; pool", pool.length);
