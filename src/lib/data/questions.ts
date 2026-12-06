import type { Question } from "../types";

// Original practice items written for Verdict, keyed to DECA performance indicators.
// Status "draft" until a second reviewer checks each against a primary source.
export const QUESTIONS: Question[] = [
  {
    id: "q-bl002-capacity",
    piCode: "BL:002",
    stem: "A 16-year-old signs a contract to buy a used car from a dealer. Which element of a valid contract is most in question?",
    choices: ["Consideration", "Capacity", "Legality", "Offer"],
    answer: 1,
    explanation:
      "Minors generally lack full legal capacity to contract, so most contracts they sign are voidable at the minor's choice. The price, the deal and its legality are not the problem here.",
    status: "draft",
  },
  {
    id: "q-bl002-frauds",
    piCode: "BL:002",
    stem: "Under the Uniform Commercial Code, a contract for the sale of goods priced at $500 or more generally must be:",
    choices: ["Notarized", "Approved by a court", "In writing to be enforceable", "Paid in full up front"],
    answer: 2,
    explanation:
      "That is the UCC's statute of frauds rule for goods. A verbal deal for $500 or more is usually hard to enforce unless there is a signed writing.",
    status: "draft",
  },
  {
    id: "q-bl069-negligence",
    piCode: "BL:069",
    stem: "A grocery store leaves a spilled drink on the floor for two hours, and a shopper slips and is hurt. The shopper would most likely sue for:",
    choices: ["Defamation", "Negligence", "Fraud", "Trespass"],
    answer: 1,
    explanation:
      "Negligence is failing to use reasonable care. The store owed shoppers a duty, breached it by leaving the spill, and that breach caused the injury.",
    status: "draft",
  },
  {
    id: "q-bl003-llc",
    piCode: "BL:003",
    stem: "Which form of business gives owners limited liability and, by default, lets profits pass through to the owners' personal tax returns?",
    choices: ["Sole proprietorship", "General partnership", "Limited liability company", "C corporation"],
    answer: 2,
    explanation:
      "An LLC protects owners' personal assets and is taxed as a pass-through by default. A C corporation also limits liability but is taxed at the company level, then again on dividends.",
    status: "draft",
  },
  {
    id: "q-bl051-trademark",
    piCode: "BL:051",
    stem: "A company wants to stop competitors from using a logo that looks like its own. The logo is best protected by a:",
    choices: ["Patent", "Trademark", "Trade secret", "Business license"],
    answer: 1,
    explanation:
      "Trademarks protect names, logos and symbols that identify a business's goods or services. Patents protect inventions; trade secrets protect confidential information.",
    status: "draft",
  },
  {
    id: "q-bl072-agent",
    piCode: "BL:072",
    stem: "A purchasing manager signs a supply deal for the company, as part of the job. In that deal, the manager is acting as the company's:",
    choices: ["Principal", "Agent", "Guarantor", "Creditor"],
    answer: 1,
    explanation:
      "An agent acts on behalf of a principal. Here the company is the principal, and it is bound by deals the manager makes within the authority of the job.",
    status: "draft",
  },
  {
    id: "q-bl161-mediation",
    piCode: "BL:161",
    stem: "What does the neutral third party do in mediation?",
    choices: [
      "Issues a binding decision both sides must follow",
      "Helps the sides reach their own agreement",
      "Represents the side with the stronger case",
      "Sends the dispute to a jury",
    ],
    answer: 1,
    explanation:
      "A mediator guides the conversation but decides nothing. In arbitration, by contrast, the arbitrator hears both sides and usually issues a binding decision.",
    status: "draft",
  },
  {
    id: "q-ei125-disclose",
    piCode: "EI:125",
    stem: "A manager finds a product flaw that is unlikely to hurt anyone but would be costly to fix. What is the most ethical first step?",
    choices: [
      "Say nothing, since harm is unlikely",
      "Quietly fix future batches and tell no one",
      "Disclose it to leadership and assess the risk and the fix",
      "Blame the supplier before anyone asks",
    ],
    answer: 2,
    explanation:
      "Responding to an ethical dilemma starts with being honest about the facts and weighing who could be affected. Hiding or shifting blame protects the company short-term and damages trust.",
    status: "draft",
  },
  {
    id: "q-bl068-diversity",
    piCode: "BL:068",
    stem: "Which court can hear a lawsuit between citizens of two different states when more than $75,000 is at stake?",
    choices: ["Small claims court", "Federal district court", "A state's supreme court only", "The U.S. Supreme Court, first"],
    answer: 1,
    explanation:
      "That is diversity jurisdiction: federal district courts can hear cases between citizens of different states when the amount in dispute exceeds $75,000.",
    status: "draft",
  },
  {
    id: "q-bl073-epa",
    piCode: "BL:073",
    stem: "Which federal agency enforces most U.S. environmental rules for businesses, such as limits on air and water pollution?",
    choices: ["OSHA", "FTC", "EPA", "SEC"],
    answer: 2,
    explanation:
      "The Environmental Protection Agency writes and enforces federal environmental regulations. OSHA covers workplace safety, the FTC consumer protection, and the SEC securities.",
    status: "draft",
  },
];
