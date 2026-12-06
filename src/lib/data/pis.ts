import type { PerformanceIndicator } from "../types";

// Source: 2026-27 HS DECA BMA performance-indicator list (MBA Research/DECA).
// PI codes + short titles used as a taxonomy only. Law & ethics first; other
// areas get seeded in Phase 1.
export const PIS: PerformanceIndicator[] = [
  { code: "BL:163", title: "Comply with the spirit and intent of laws and regulations", area: "BL", level: "CS", tier: 1 },
  { code: "BL:067", title: "Discuss the nature of law and sources of law in the United States", area: "BL", level: "SP", tier: 1 },
  { code: "BL:068", title: "Describe the United States' judicial system", area: "BL", level: "SP", tier: 1 },
  { code: "BL:051", title: "Describe methods used to protect intellectual property", area: "BL", level: "SP", tier: 1 },
  { code: "BL:001", title: "Describe legal issues affecting businesses", area: "BL", level: "SP", tier: 1 },
  { code: "BL:069", title: "Identify the basic torts relating to business enterprises", area: "BL", level: "SP", tier: 1 },
  { code: "BL:002", title: "Describe the nature of legally binding contracts", area: "BL", level: "SP", tier: 1 },
  { code: "BL:070", title: "Describe the nature of legal procedure", area: "BL", level: "SP", tier: 1 },
  { code: "BL:071", title: "Discuss the nature of debtor-creditor relationships", area: "BL", level: "SP", tier: 1 },
  { code: "BL:072", title: "Explain the nature of agency relationships", area: "BL", level: "SP", tier: 1 },
  { code: "BL:073", title: "Discuss the nature of environmental law", area: "BL", level: "SP", tier: 1 },
  { code: "BL:074", title: "Discuss the role of administrative law", area: "BL", level: "SP", tier: 1 },
  { code: "BL:003", title: "Explain types of business ownership", area: "BL", level: "CS", tier: 1 },
  { code: "BL:145", title: "Explain the nature of import/export law", area: "BL", level: "SP", tier: 1 },
  { code: "BL:126", title: "Describe the nature of customs regulations", area: "BL", level: "SP", tier: 1 },
  { code: "BL:159", title: "Describe factors affecting the settlement of legal matters", area: "BL", level: "SP", tier: 2 },
  { code: "BL:160", title: "Describe the litigation process", area: "BL", level: "SP", tier: 2 },
  { code: "BL:161", title: "Discuss the arbitration/mediation process", area: "BL", level: "SP", tier: 2 },
  { code: "EI:004", title: "Demonstrate ethical work habits", area: "EI", level: "PQ", tier: 1 },
  { code: "EI:123", title: "Describe the nature of ethics", area: "EI", level: "CS", tier: 1 },
  { code: "EI:124", title: "Explain reasons for ethical dilemmas", area: "EI", level: "CS", tier: 1 },
  { code: "EI:125", title: "Recognize and respond to ethical dilemmas", area: "EI", level: "CS", tier: 1 },
  { code: "EI:038", title: "Explain ethical considerations in providing information", area: "EI", level: "SP", tier: 1 },
  { code: "EI:131", title: "Explain the nature of ethical leadership", area: "EI", level: "CS", tier: 1 },
  { code: "EI:132", title: "Model ethical behavior", area: "EI", level: "CS", tier: 1 },
  { code: "EC:106", title: "Explain the nature of business ethics", area: "EC", level: "SP", tier: 1 },
];

/** The back of each Study Nook card: what a judge wants to hear when this indicator is on the case.
    Original summaries, three points each, phrased the way you'd say them in the room. */
export const PI_SAY: Record<string, string[]> = {
  "BL:163": [
    "Following the law means meeting its purpose, not just finding a loophole",
    "Point to the specific rule and why it exists (safety, fairness, honesty)",
    "Recommend a policy or training so the whole team complies by default",
  ],
  "BL:067": [
    "U.S. law comes from constitutions, statutes, agency regulations and court decisions (common law)",
    "Federal law outranks state law when they conflict",
    "Say which source applies to the case and why",
  ],
  "BL:068": [
    "There are two parallel systems: federal courts and state courts",
    "Trial courts hear evidence; appellate courts review legal errors; supreme courts have the final word",
    "Small disputes can go to small claims court, which is faster and cheaper",
  ],
  "BL:051": [
    "Name the right tool: patent (inventions), copyright (creative work), trademark (brand), trade secret (confidential info)",
    "Protect it with registration, NDAs, limited access and employee agreements",
    "Explain what to do if someone infringes: document it, send a cease-and-desist, then consider legal action",
  ],
  "BL:001": [
    "Name the legal issues the business faces: contracts, liability, employment, IP, regulation",
    "Explain the risk each one creates: lawsuits, fines, lost reputation",
    "Recommend a prevention step for each, such as written policies, insurance or legal review",
  ],
  "BL:069": [
    "A tort is a civil wrong that causes harm; the main types are intentional, negligence and strict liability",
    "For negligence, walk through duty, breach, causation and damages",
    "Recommend how the business reduces its exposure: inspections, training, records, insurance",
  ],
  "BL:002": [
    "List the elements: offer, acceptance, consideration, capacity, legality and mutual consent",
    "Spot the weak element in the case (a minor signing, nothing in writing, an unclear price)",
    "Recommend written contracts with clear terms, signed by someone with authority",
  ],
  "BL:070": [
    "Civil cases settle disputes between parties; criminal cases are brought by the government",
    "The steps run: complaint, answer, discovery, trial, verdict, possible appeal",
    "Note how long and costly that is, which is why settling often makes sense",
  ],
  "BL:071": [
    "A creditor lends money or extends credit; a debtor owes it",
    "Secured debts are backed by collateral; unsecured ones are not",
    "Explain the creditor's options (liens, collections) and the debtor's protections (bankruptcy, fair collection laws)",
  ],
  "BL:072": [
    "An agent acts for a principal, and the principal is bound by what the agent does within their authority",
    "Agents owe fiduciary duties: loyalty, obedience, care and accounting",
    "Recommend spelling out who can sign or promise what, in writing",
  ],
  "BL:073": [
    "Environmental laws limit pollution and protect air, water and land; the EPA enforces them federally",
    "Breaking them brings fines, cleanup costs and damage to reputation",
    "Recommend compliance audits and turning sustainability into a selling point",
  ],
  "BL:074": [
    "Government agencies make and enforce rules within the authority lawmakers give them",
    "Examples: OSHA (safety), FTC (fair trade), EEOC (hiring discrimination)",
    "Explain how the business stays compliant and what happens in an inspection",
  ],
  "BL:003": [
    "Compare sole proprietorship, partnership, corporation and LLC",
    "The key trade-offs are personal liability, taxes, control and how easy it is to raise money",
    "Recommend the form that fits this owner's risk and growth plans",
  ],
  "BL:145": [
    "Import and export laws control what can cross borders and how",
    "Tariffs, quotas, licenses and embargoes all apply",
    "Recommend working with a customs broker and keeping accurate records",
  ],
  "BL:126": [
    "Customs checks, values and taxes goods entering the country",
    "Shipments need correct classification, paperwork and duties paid",
    "Mistakes cause delays, fines or seized goods, so build a checklist",
  ],
  "BL:159": [
    "Cost, time, strength of evidence and reputation all push toward settling or fighting",
    "Settling gives certainty and privacy; going to trial risks a bigger loss",
    "Recommend a path based on what the business values most",
  ],
  "BL:160": [
    "The steps are: pleadings, discovery, motions, trial, verdict, appeal",
    "Each step adds cost and time, often months or years",
    "Explain where settlement can happen along the way",
  ],
  "BL:161": [
    "Mediation: a neutral helps both sides agree, and nothing is forced on them",
    "Arbitration: a neutral decides, usually with a binding result",
    "Both are faster, cheaper and more private than court; recommend one that fits the relationship",
  ],
  "EI:004": [
    "Ethical work habits are honesty, reliability, fairness and respect",
    "Show what that looks like on the job: being on time, accurate records, owning mistakes",
    "Recommend how managers model and reward those habits",
  ],
  "EI:123": [
    "Ethics are principles of right and wrong that guide choices beyond what the law requires",
    "Something can be legal and still unethical",
    "Tie the case decision to values like honesty, fairness and responsibility",
  ],
  "EI:124": [
    "Dilemmas come from pressure, conflicting loyalties, unclear rules and short-term incentives",
    "Name the pressure in this case: money, deadlines, a boss's request",
    "Recommend removing the pressure point, not just warning people",
  ],
  "EI:125": [
    "Recognize the dilemma: identify the stakeholders and the values in conflict",
    "Weigh the options using tests like legality, fairness, and how it would look on the news",
    "Choose, act and communicate the decision openly",
  ],
  "EI:038": [
    "Information should be truthful, complete and not misleading",
    "Respect confidentiality and privacy, and share only what you're authorized to",
    "Recommend clear rules on what can be disclosed, to whom and when",
  ],
  "EI:131": [
    "Ethical leaders set the tone from the top and model the behavior they expect",
    "They communicate values, make fair decisions and hold everyone accountable",
    "Recommend specific leader actions: a code, training, an open-door reporting channel",
  ],
  "EI:132": [
    "Modeling means doing the right thing visibly, especially when it costs you",
    "Admit mistakes and treat people consistently",
    "Show how modeling shapes the culture and earns trust",
  ],
  "EC:106": [
    "Business ethics apply moral principles to business decisions",
    "Ethical companies build trust with customers, employees and investors",
    "Show that ethics pay off in the long run through reputation, loyalty and less legal risk",
  ],
};

/** An indicator's title, from our own list or DECA's full 2026-27 BMA list. */
import { OFFICIAL_PIS } from "./pisOfficial";
export const piTitle = (code: string) => PIS.find((p) => p.code === code)?.title ?? OFFICIAL_PIS.find((p) => p.code === code)?.title ?? code;
/** What to say for an indicator that has no hand-written hints yet. */
export const PI_SAY_GENERIC = [
  "Say the indicator out loud, then explain it in one sentence of your own.",
  "Tie it to one specific fact or number from this case.",
  "Say what you'd do because of it, and why that helps the business.",
];
