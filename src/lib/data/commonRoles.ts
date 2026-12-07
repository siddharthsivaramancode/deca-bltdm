// The judge roles that show up most often in BLTDM role-plays, written as titles only.
// DECA never names the judge, so neither does Verdict. This is original study material,
// not DECA text. Legal points are kept at a high-school level: know the idea, then apply it.

export type RoleGroup =
  | "Operations"
  | "Legal & Risk"
  | "People"
  | "Customer & Brand"
  | "Ownership & Strategy";

export interface CommonRole {
  /** kebab-case id, e.g. "store-manager" */
  id: string;
  title: string;
  group: RoleGroup;
  /** one of the app's sticker colors */
  color: string;
  /** 2 sentences: who they are, what keeps them up at night */
  personaSummary: string;
  topPriorities: [string, string, string];
  keyMetrics: [string, string, string];
  /** 2-3 items: the legal or ethical concept and how teams fall into it */
  commonLegalEthicalTraps: string[];
  /** what a team would actually say to open the presentation */
  sampleOpeningPitch: string;
}

export const ROLE_GROUPS: RoleGroup[] = [
  "Operations",
  "Legal & Risk",
  "People",
  "Customer & Brand",
  "Ownership & Strategy",
];

export const COMMON_ROLES: CommonRole[] = [
  {
    id: "store-manager",
    title: "Store / General Manager",
    group: "Operations",
    color: "#f7d774",
    personaSummary:
      "Runs one location day to day, managing the schedule, the floor, the customers and the team. What keeps them up at night is a slip, a lawsuit or a staffing gap that hits their store before they can fix it.",
    topPriorities: [
      "Keep the store safe, staffed and open",
      "Hit the sales and labor budget for the month",
      "Protect the store's reputation with customers and employees",
    ],
    keyMetrics: [
      "Shrink rate (% of sales lost to theft or damage)",
      "Labor cost as a % of sales",
      "Customer satisfaction or review score",
    ],
    commonLegalEthicalTraps: [
      "Negligence and premises liability: teams recommend saving money on cleanup, repairs or security without noticing the store owes customers a duty to keep the premises reasonably safe.",
      "Respondeat superior (agency): teams forget the business is usually responsible for what employees do on the job, so \"it was just one employee\" does not protect the store.",
      "Employment discrimination: teams suggest cutting or changing someone's hours because of age, disability or pregnancy, which can violate federal anti-discrimination laws.",
    ],
    sampleOpeningPitch:
      "Good morning, Store Manager. Thank you for meeting with us about the rise in customer injuries near the entrance. We reviewed the incidents and our recommendation is a low-cost safety plan covering cleanup checks, better mats and staff training, which protects customers and lowers the store's legal risk.",
  },
  {
    id: "vp-operations",
    title: "VP of Operations",
    group: "Operations",
    color: "#a6dcc8",
    personaSummary:
      "Oversees how the whole company delivers its product or service across many locations. What keeps them up at night is a process that works in one place and breaks in ten others.",
    topPriorities: [
      "Make operations consistent and efficient across locations",
      "Control costs without hurting quality or safety",
      "Scale up smoothly without surprises",
    ],
    keyMetrics: [
      "Operating margin (profit left after running costs)",
      "On-time and in-full delivery rate",
      "Cost per unit or cost per order",
    ],
    commonLegalEthicalTraps: [
      "Breach of contract: teams promise a delivery date or volume that the company cannot meet, forgetting that missed terms can make the company liable for damages.",
      "Product liability: teams cut inspection or testing steps to save money, but a business can be strictly liable when a defective product injures someone.",
      "Workplace safety (OSHA): teams speed up the line or trim safety steps for efficiency without realizing employers must keep a safe workplace.",
    ],
    sampleOpeningPitch:
      "Good afternoon, Vice President of Operations. We understand you want to cut order errors across all locations without raising costs. Our recommendation is a standard checklist and a short pilot at two sites, which improves quality and keeps the company within its contracts and safety rules.",
  },
  {
    id: "hr-director",
    title: "HR Director",
    group: "People",
    color: "#c4bdf2",
    personaSummary:
      "Leads hiring, pay, training, discipline and employee relations for the company. What keeps them up at night is a complaint or a policy that turns into a discrimination or wage claim.",
    topPriorities: [
      "Hire, keep and develop good employees",
      "Follow employment laws and apply policies fairly",
      "Handle complaints and conflicts before they grow",
    ],
    keyMetrics: [
      "Employee turnover rate (% of staff who leave per year)",
      "Time to hire and cost per hire",
      "Number of formal complaints or claims",
    ],
    commonLegalEthicalTraps: [
      "Employment discrimination: teams treat one group of employees or applicants differently, even \"for business reasons,\" which can violate Title VII, the ADA or age discrimination laws.",
      "At-will employment: teams assume the company can fire anyone for any reason, forgetting that firing for a protected trait or in retaliation for a complaint is illegal.",
      "Worker classification and wages: teams label workers as contractors or exempt from overtime to save money, but the law looks at how much control the company has over the work.",
    ],
    sampleOpeningPitch:
      "Hello, HR Director, and thank you for your time. We looked at the complaints about uneven scheduling and our recommendation is a clear, written scheduling policy with a simple complaint process. That treats employees fairly, lowers turnover and reduces the company's discrimination risk.",
  },
  {
    id: "ethics-compliance-officer",
    title: "Ethics & Compliance Officer",
    group: "Legal & Risk",
    color: "#f5a9b8",
    personaSummary:
      "Makes sure the company follows the law and its own code of conduct, and runs the reporting hotline. What keeps them up at night is a problem that gets hidden until it becomes a scandal.",
    topPriorities: [
      "Keep the company in line with laws and its own code of ethics",
      "Make it safe for employees to report problems",
      "Train staff to spot and avoid violations",
    ],
    keyMetrics: [
      "Hotline reports received and how fast they are resolved",
      "Employee training completion rate",
      "Number and cost of compliance violations or fines",
    ],
    commonLegalEthicalTraps: [
      "Whistleblower retaliation: teams suggest punishing or reassigning an employee who reported a problem, which can break whistleblower protections and look like a cover-up.",
      "Sarbanes-Oxley (financial reporting): teams go along with adjusting numbers or hiding a problem from auditors, but public companies must keep accurate records and honest controls.",
      "Conflicts of interest: teams overlook a manager who benefits personally from a company decision, which can break the code of conduct even if no law is broken.",
    ],
    sampleOpeningPitch:
      "Good morning, Ethics and Compliance Officer. We understand an employee reported a possible billing problem, and you need a response that is fair and lawful. We recommend a prompt, independent review, protection for the employee who spoke up, and a fix to the billing process.",
  },
  {
    id: "franchise-owner",
    title: "Franchise Owner",
    group: "Ownership & Strategy",
    color: "#8fb8f5",
    personaSummary:
      "Owns and runs one or more locations under a larger brand and pays fees to the franchisor. What keeps them up at night is a brand rule or a bad decision at headquarters that costs them their own money.",
    topPriorities: [
      "Make the location profitable after royalties and fees",
      "Follow the franchisor's standards without losing control of daily decisions",
      "Protect the brand name that customers trust",
    ],
    keyMetrics: [
      "Same-store sales growth (sales compared with the same period last year)",
      "Net profit after royalty fees",
      "Return on investment (profit compared with what was put in)",
    ],
    commonLegalEthicalTraps: [
      "Franchise disclosure: teams overlook that a franchisor must give a franchisee accurate information (the FTC Franchise Rule disclosure document) before they sign, so misleading earnings claims are risky.",
      "Contract terms: teams ignore the franchise agreement, such as required suppliers, territory and fees, and suggest changes the contract does not allow.",
      "Agency and liability: teams forget customers may hold the brand and the owner responsible for an employee's actions, since both can look like the employer.",
    ],
    sampleOpeningPitch:
      "Good afternoon, Franchise Owner. We know you want to lift sales at your location without breaking your franchise agreement. Our recommendation is a local promotion that follows the brand's rules, and we have checked it against your contract and the costs.",
  },
  {
    id: "corporate-counsel",
    title: "Corporate Counsel",
    group: "Legal & Risk",
    color: "#f2a97e",
    personaSummary:
      "The company's in-house lawyer, who reviews contracts, advises managers and handles legal disputes. What keeps them up at night is a business decision made fast that creates a legal problem later.",
    topPriorities: [
      "Keep the company out of lawsuits and legal trouble",
      "Review contracts and agreements before they are signed",
      "Protect the company's trademarks, trade secrets and other intellectual property",
    ],
    keyMetrics: [
      "Number and cost of open legal disputes",
      "Contract review turnaround time",
      "Outside legal fees compared with budget",
    ],
    commonLegalEthicalTraps: [
      "Statute of frauds and written contracts: teams rely on a handshake or text promise for a large or long-term deal, but certain contracts must be in writing to be enforceable.",
      "Intellectual property: teams copy a competitor's logo, content or product design, or use a protected name, which can mean trademark, copyright or patent infringement.",
      "Antitrust: teams suggest agreeing with a competitor on prices or splitting up customers, which can be illegal price fixing.",
    ],
    sampleOpeningPitch:
      "Hello, Corporate Counsel, and thank you for meeting with us. We reviewed the proposed supplier deal and found risks in the terms and the verbal promises made. We recommend putting every key term in a signed written contract and adjusting two clauses before the company commits.",
  },
  {
    id: "risk-management-director",
    title: "Risk Management Director",
    group: "Legal & Risk",
    color: "#a6dcc8",
    personaSummary:
      "Finds, ranks and plans for the things that could hurt the company, from injuries and lawsuits to data breaches and insurance gaps. What keeps them up at night is the risk nobody planned for.",
    topPriorities: [
      "Spot risks early and rank them by how likely and how costly they are",
      "Choose the right response: avoid, reduce, transfer (insurance) or accept the risk",
      "Keep insurance coverage matched to real exposure",
    ],
    keyMetrics: [
      "Number and severity of incidents or claims",
      "Insurance premiums and claim costs",
      "Cost of a risk compared with the cost of preventing it",
    ],
    commonLegalEthicalTraps: [
      "Negligence: teams skip a known safety fix because it costs money, but knowing about a hazard and not acting makes a negligence claim much stronger.",
      "Data privacy: teams collect or keep customer data without a clear need or protection, which can violate privacy laws and breach notification rules.",
      "Over-relying on insurance: teams assume insurance covers everything, but policies have limits and exclusions, and it cannot repair damage to the company's reputation.",
    ],
    sampleOpeningPitch:
      "Good morning, Risk Management Director. We understand you want to reduce the company's exposure after last quarter's customer data scare. We recommend fixing the highest risks first with limits on stored data, staff training and a response plan, and reviewing insurance coverage for what remains.",
  },
  {
    id: "public-relations-manager",
    title: "Public Relations Manager",
    group: "Customer & Brand",
    color: "#f5a9b8",
    personaSummary:
      "Shapes what the public, the media and customers hear about the company, especially during a problem. What keeps them up at night is a bad story or social media post spreading faster than the facts.",
    topPriorities: [
      "Protect and rebuild the company's reputation",
      "Communicate honestly and quickly during a crisis",
      "Keep one consistent message across media and social channels",
    ],
    keyMetrics: [
      "Media coverage tone (positive, neutral or negative)",
      "Social media sentiment and reach",
      "Brand trust or favorability from customer surveys",
    ],
    commonLegalEthicalTraps: [
      "Defamation: teams suggest publicly blaming a person or competitor, but a false statement of fact that harms someone's reputation can lead to a libel or slander claim.",
      "Deceptive advertising and consumer protection: teams spin or exaggerate claims in a statement or ad, which the FTC can treat as misleading customers.",
      "Honesty in a crisis: teams hide or delay bad news to protect the image, which usually backfires and can break disclosure or safety-notice duties.",
    ],
    sampleOpeningPitch:
      "Good afternoon, Public Relations Manager. We understand an online review has spread claims about our product and you need a response. We recommend a fast, honest public statement that sticks to verified facts and a direct offer to make things right, which protects the brand without legal risk.",
  },
  {
    id: "supply-chain-director",
    title: "Supply Chain Director",
    group: "Operations",
    color: "#c4bdf2",
    personaSummary:
      "Manages suppliers, shipping and inventory so the right products arrive at the right time and cost. What keeps them up at night is a late shipment, a supplier problem or a shortage that stops the business.",
    topPriorities: [
      "Keep products and materials flowing without shortages",
      "Lower costs while keeping quality and safe sourcing",
      "Build backup plans so one supplier failure does not stop everything",
    ],
    keyMetrics: [
      "On-time delivery rate from suppliers",
      "Inventory turnover (how often stock sells and is replaced)",
      "Landed cost per unit (price plus shipping and fees)",
    ],
    commonLegalEthicalTraps: [
      "Sales and supplier contracts (UCC): teams change an order or accept a substitute without a written agreement, forgetting that goods contracts have rules for warranties, delivery and what counts as breach.",
      "Product liability and sourcing: teams choose the cheapest supplier without checking safety, and the company can still be liable for a dangerous product it sells.",
      "Ethical sourcing: teams ignore unsafe conditions or child labor at a supplier, which can damage the brand and break laws and customer expectations.",
    ],
    sampleOpeningPitch:
      "Good morning, Supply Chain Director. We understand your main supplier has missed three deliveries and you need a plan. We recommend adding a second approved supplier with a written contract that sets delivery and quality terms, which keeps shelves stocked and protects the company if a shipment fails.",
  },
  {
    id: "small-business-owner",
    title: "Small Business Owner",
    group: "Ownership & Strategy",
    color: "#f2a97e",
    personaSummary:
      "Owns the business, makes the final call and often does many jobs at once with limited cash. What keeps them up at night is one big mistake or lawsuit that the business cannot afford to survive.",
    topPriorities: [
      "Keep cash flowing and the doors open",
      "Grow carefully without taking on more risk than the business can handle",
      "Protect the owner's personal finances and the company's reputation",
    ],
    keyMetrics: [
      "Net profit margin (profit as a % of sales)",
      "Cash on hand and monthly cash flow",
      "Customer repeat rate",
    ],
    commonLegalEthicalTraps: [
      "Business structure and liability: teams forget that a sole proprietor is personally responsible for business debts and lawsuits, while an LLC or corporation can limit that risk.",
      "Contracts and the statute of frauds: teams rely on verbal promises with a customer, supplier or landlord, and certain agreements must be in writing to be enforceable.",
      "Consumer protection: teams use misleading prices, hidden fees or false sale claims to boost sales, which can break FTC and state consumer protection rules.",
    ],
    sampleOpeningPitch:
      "Hello, and thank you for meeting with us, Owner. We understand you want to grow but cannot risk the business's cash or your personal savings. We recommend a small, low-cost first step with a written agreement and the right insurance, so the business can grow and your risk stays limited.",
  },
  {
    id: "regional-director",
    title: "Regional Director",
    group: "Ownership & Strategy",
    color: "#8fb8f5",
    personaSummary:
      "Oversees a group of stores or branches in one area and answers to headquarters for their results. What keeps them up at night is one weak location dragging down the whole region, or a local problem becoming a company-wide one.",
    topPriorities: [
      "Hit regional sales and profit targets",
      "Keep every location following company policy and the law",
      "Develop strong store managers and fix weak locations",
    ],
    keyMetrics: [
      "Regional sales growth versus target",
      "Same-store sales and profit by location",
      "Compliance audit scores across locations",
    ],
    commonLegalEthicalTraps: [
      "Agency and respondeat superior: teams forget that managers acting within their jobs can bind and expose the company, so one location's mistake becomes the whole company's liability.",
      "Uneven policy enforcement: teams apply rules differently at different stores, which can look like discrimination or break the company's own policies.",
      "Antitrust: teams suggest coordinating prices or territories with a competitor in the area, which can be illegal even if it seems like smart planning.",
    ],
    sampleOpeningPitch:
      "Good afternoon, Regional Director. We understand one location is falling behind and putting your region's targets at risk. We recommend a clear improvement plan with consistent policies and manager coaching, which lifts results while keeping every store compliant.",
  },
  {
    id: "customer-experience-lead",
    title: "Customer Experience Lead",
    group: "Customer & Brand",
    color: "#f7d774",
    personaSummary:
      "Owns how customers feel at every step, from the first visit to support and returns. What keeps them up at night is a bad experience that turns into a viral complaint or a lost loyal customer.",
    topPriorities: [
      "Make every customer interaction easy and consistent",
      "Fix complaints quickly and learn from them",
      "Grow loyalty and repeat business",
    ],
    keyMetrics: [
      "Net Promoter Score (how likely customers are to recommend you)",
      "First-contact resolution rate (issues fixed on the first try)",
      "Customer retention or repeat purchase rate",
    ],
    commonLegalEthicalTraps: [
      "Consumer protection and warranties: teams change return or refund promises in a way that conflicts with what was advertised or promised, which can mislead customers.",
      "Data privacy: teams collect extra customer data for personalization without clear notice or consent, which can break privacy laws and customer trust.",
      "Deceptive practices: teams use fake urgency, hidden fees or incentivized reviews without disclosure, which the FTC can treat as unfair or misleading.",
    ],
    sampleOpeningPitch:
      "Hello, Customer Experience Lead, and thank you for meeting with us. We understand complaints about the return process are growing, and you want a fix that keeps customers loyal. We recommend a simpler, clearly written return policy and faster support, with customer data used only with permission.",
  },
];

export const roleById = (id: string): CommonRole | undefined =>
  COMMON_ROLES.find((r) => r.id === id);
