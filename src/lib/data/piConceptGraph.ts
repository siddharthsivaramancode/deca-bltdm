// Concept graph for the deterministic BLTDM grader.
// Maps every BLTDM performance indicator to 1-3 doctrine clusters. Each cluster carries
// formal terms, everyday phrasings, required analytical elements and concrete remedies.

export interface DoctrineCluster {
  id: string;
  name: string;
  canonical: string[];
  colloquial: string[];
  elements: string[];
  elementKeys: string[][];
  remedies: string[];
  remedyKeys: string[];
}

const LIST: DoctrineCluster[] = [
  // ================= BUSINESS LAW =================
  {
    id: "contract-formation",
    name: "Contract Formation and Elements",
    canonical: ["offer and acceptance", "consideration", "legally binding contract", "mutual assent", "meeting of the minds", "capacity to contract", "legal purpose", "valid contract", "void contract", "voidable contract", "unenforceable contract", "express contract", "implied contract"],
    colloquial: ["we have a deal", "they agreed to it", "both sides agreed", "they signed it", "something of value exchanged", "a promise in exchange", "they shook on it", "the agreement counts", "it is a binding deal", "can they back out", "a minor signed", "the offer was accepted"],
    elements: ["identify offer and acceptance", "check consideration and capacity", "confirm legality and genuine consent", "state whether the contract is enforceable"],
    elementKeys: [
      ["offer", "acceptance", "accepted the offer", "mutual agreement", "meeting of the minds", "both agreed"],
      ["consideration", "something of value", "exchange of value", "capacity", "legal age", "minor", "mentally competent"],
      ["legal purpose", "legality", "illegal", "duress", "fraud", "undue influence", "mistake", "genuine consent"],
      ["enforceable", "binding", "valid contract", "void", "voidable", "can be enforced", "hold up in court"]
    ],
    remedies: ["put every term in a signed written contract", "have counsel review before signing", "confirm each party has capacity and authority", "document the exchange of value"],
    remedyKeys: ["written contract", "sign", "signed agreement", "get it in writing", "review with counsel", "have a lawyer review", "attorney review", "clear terms", "spell out terms", "document", "verify authority", "addendum"]
  },
  {
    id: "statute-of-frauds",
    name: "Statute of Frauds",
    canonical: ["statute of frauds", "written contract requirement", "ucc 2-201", "contract must be in writing", "writing requirement", "signed writing", "oral contract", "parol evidence rule", "merchant's confirmation"],
    colloquial: ["verbal deal over $500", "handshake deal", "get it in writing", "oral agreement", "nothing signed", "only said it out loud", "no paper trail", "verbal promise", "just a phone call deal", "an email might count", "it was never written down"],
    elements: ["identify the contract type", "check whether it must be in writing", "note exceptions such as part performance", "state consequence if unenforceable"],
    elementKeys: [
      ["type of contract", "sale of goods", "real estate", "land", "over a year", "more than a year", "surety", "marriage"],
      ["must be in writing", "needs to be written", "required in writing", "signed by", "writing requirement", "$500", "five hundred"],
      ["exception", "part performance", "promissory estoppel", "specially manufactured", "merchant confirmation", "admitted in court"],
      ["not enforceable", "unenforceable", "cannot be enforced", "can't enforce", "hard to prove", "no proof"]
    ],
    remedies: ["put the agreement in a signed written contract", "send a written confirmation of any oral deal", "keep emails and texts that show the terms", "add an integration clause"],
    remedyKeys: ["sign", "written contract", "get it in writing", "written confirmation", "confirm in writing", "addendum", "review with counsel", "keep records", "email confirmation", "paper trail", "memorialize"]
  },
  {
    id: "contract-remedies-damages",
    name: "Breach of Contract and Remedies",
    canonical: ["breach of contract", "material breach", "anticipatory repudiation", "compensatory damages", "consequential damages", "liquidated damages", "specific performance", "rescission", "restitution", "injunction", "duty to mitigate", "nominal damages", "cure period", "waiver"],
    colloquial: ["they didn't hold up their end", "broke the agreement", "failed to deliver", "backed out of the deal", "didn't pay", "we want our money back", "make them pay for the loss", "give them a chance to fix it", "cancel the deal", "sue for the loss", "walk away from the contract", "late delivery"],
    elements: ["identify the breach and whether it is material", "identify the available remedy", "quantify damages and mitigation", "consider practical alternatives to suing"],
    elementKeys: [
      ["breach", "broke the contract", "material breach", "failed to perform", "did not deliver", "non-performance", "default"],
      ["damages", "specific performance", "rescission", "refund", "restitution", "injunction", "compensatory", "liquidated"],
      ["mitigate", "mitigation", "losses", "lost profit", "cost of", "amount owed", "quantify"],
      ["negotiate", "settle", "cure", "second chance", "renegotiate", "mediation", "walk away", "terminate"]
    ],
    remedies: ["send written notice of breach and a cure deadline", "negotiate a settlement or revised terms", "seek damages or specific performance if cure fails", "add liquidated damages and cure clauses to future contracts"],
    remedyKeys: ["notice of breach", "written notice", "cure period", "give them time to fix", "negotiate", "settlement", "settle", "demand letter", "damages", "refund", "terminate the contract", "liquidated damages clause", "specific performance", "mitigate"]
  },
  {
    id: "ucc-sales",
    name: "UCC and Sales of Goods",
    canonical: ["uniform commercial code", "ucc article 2", "sale of goods", "merchant", "battle of the forms", "firm offer", "perfect tender rule", "acceptance and rejection of goods", "risk of loss", "title to goods", "right to inspect", "revocation of acceptance", "sales contract", "delivery terms"],
    colloquial: ["buying and selling products", "the shipment was wrong", "goods arrived damaged", "reject the delivery", "who pays if it gets lost in shipping", "the order didn't match", "returned the merchandise", "they sent the wrong items", "stock we ordered", "purchase order terms", "invoice and order don't match"],
    elements: ["decide whether the deal is a sale of goods", "apply UCC rules on terms and delivery", "address inspection, acceptance or rejection", "state the buyer and seller remedies"],
    elementKeys: [
      ["goods", "sale of goods", "products", "merchandise", "ucc", "uniform commercial code", "merchant"],
      ["terms", "delivery", "shipping", "risk of loss", "title", "fob", "purchase order", "invoice"],
      ["inspect", "inspection", "accept", "reject", "rejection", "perfect tender", "nonconforming", "wrong items"],
      ["cover", "refund", "replacement", "repair", "cancel the order", "remedy", "damages", "resell"]
    ],
    remedies: ["inspect goods on arrival and reject nonconforming items in writing", "state delivery, risk-of-loss and payment terms in the purchase order", "keep inspection and shipping records", "offer replacement, repair or refund"],
    remedyKeys: ["inspect on arrival", "reject in writing", "purchase order", "delivery terms", "shipping terms", "replacement", "refund", "return policy", "insurance on shipment", "keep records", "bill of lading", "written notice", "repair or replace"]
  },
  {
    id: "warranties",
    name: "Warranties",
    canonical: ["express warranty", "implied warranty of merchantability", "implied warranty of fitness for a particular purpose", "warranty of title", "disclaimer of warranty", "as is", "breach of warranty", "magnuson-moss warranty act", "limited warranty", "full warranty", "lemon law"],
    colloquial: ["we promised it would work", "money back guarantee", "the product doesn't do what the ad said", "sold as is", "it broke right away", "it's covered under warranty", "guarantee on the product", "it didn't live up to its claims", "fix it for free", "fit for its purpose"],
    elements: ["identify the type of warranty", "show how it was made or implied", "show breach or disclaimer", "state the remedy"],
    elementKeys: [
      ["express warranty", "implied warranty", "merchantability", "fitness for a particular purpose", "guarantee", "promised"],
      ["advertisement", "label", "salesperson said", "description", "sample", "ad claims", "promise"],
      ["breach of warranty", "disclaimer", "as is", "defective", "didn't work", "not as described", "broke"],
      ["repair", "replace", "refund", "damages", "honor the warranty", "recall"]
    ],
    remedies: ["honor the warranty with repair, replacement or refund", "make marketing claims match what the product really does", "state any disclaimers or limits conspicuously in writing", "train sales staff not to over-promise"],
    remedyKeys: ["honor the warranty", "repair", "replace", "refund", "accurate claims", "conspicuous disclaimer", "in writing", "train staff", "do not overpromise", "test the product", "clear labeling", "limited warranty", "warranty terms"]
  },
  {
    id: "product-liability",
    name: "Product Liability",
    canonical: ["product liability", "strict liability", "design defect", "manufacturing defect", "failure to warn", "defective product", "recall", "cpsc", "consumer product safety commission", "duty to warn", "chain of distribution", "foreseeable misuse"],
    colloquial: ["the product hurt someone", "it caught fire", "someone got injured using it", "no warning label", "unsafe product", "faulty design", "pull it off the shelves", "a customer was hurt", "dangerous to use", "contaminated", "product recall", "defect in the product"],
    elements: ["identify the defect type", "show injury and causation", "identify who is liable in the chain", "state recall and prevention steps"],
    elementKeys: [
      ["design defect", "manufacturing defect", "defective", "failure to warn", "warning label", "unsafe", "flaw"],
      ["injured", "injury", "harm", "caused", "causation", "hurt", "damages", "lawsuit"],
      ["strict liability", "manufacturer", "retailer", "seller", "liable", "responsible", "supplier"],
      ["recall", "stop selling", "pull the product", "notify", "cpsc", "report"]
    ],
    remedies: ["recall or stop selling the defective product immediately", "add clear warnings and instructions", "notify regulators and customers", "strengthen testing and quality control"],
    remedyKeys: ["recall", "stop selling", "pull from shelves", "warning label", "clear warnings", "instructions", "notify customers", "report to cpsc", "testing", "quality control", "liability insurance", "compensate", "redesign", "safety review"]
  },
  {
    id: "negligence",
    name: "Negligence",
    canonical: ["negligence", "duty of care", "breach of duty", "proximate cause", "causation", "foreseeability", "reasonable person standard", "comparative negligence", "contributory negligence", "res ipsa loquitur", "vicarious liability", "premises liability", "gross negligence", "standard of care"],
    colloquial: ["they didn't take reasonable care", "careless", "should have known better", "wet floor with no sign", "failed to protect customers", "accident that could have been avoided", "they were reckless", "someone slipped", "not careful enough", "foreseeable harm", "it was the company's fault"],
    elements: ["state the duty owed", "show the duty was breached", "show causation and foreseeable harm", "state damages and defenses"],
    elementKeys: [
      ["duty", "duty of care", "owed a duty", "responsible for", "reasonable care", "reasonable person"],
      ["breach", "failed to", "careless", "did not take care", "ignored", "should have"],
      ["cause", "causation", "foreseeable", "proximate", "led to", "resulted in", "because of"],
      ["damages", "injury", "harm", "compensation", "comparative negligence", "at fault", "defense"]
    ],
    remedies: ["fix the hazard and add safety procedures", "train employees on duty of care", "document inspections and incidents", "carry liability insurance and settle early"],
    remedyKeys: ["fix the hazard", "safety procedures", "training", "inspect", "inspection log", "warning signs", "document incidents", "liability insurance", "settle", "compensate", "preventive maintenance", "incident report", "risk assessment"]
  },
  {
    id: "intentional-torts-defamation",
    name: "Intentional Torts, Fraud and Defamation",
    canonical: ["intentional tort", "defamation", "libel", "slander", "fraud", "fraudulent misrepresentation", "negligent misrepresentation", "tortious interference", "false imprisonment", "assault and battery", "trespass", "conversion", "invasion of privacy", "false light", "puffery"],
    colloquial: ["they lied to get the sale", "spread false rumors", "said something untrue about us", "ruined our reputation", "trashed us online", "made false claims", "knew it was false", "tricked the customer", "fake reviews", "stole our client", "lied about the product", "deceived them"],
    elements: ["identify the tort", "show intent or false statement", "show harm", "state defenses and consequences"],
    elementKeys: [
      ["tort", "defamation", "libel", "slander", "fraud", "misrepresentation", "interference", "invasion of privacy"],
      ["intentional", "on purpose", "knew it was false", "false statement", "lied", "deliberate", "reckless"],
      ["harm", "damages", "reputation", "lost sales", "lost business", "injured", "financial loss"],
      ["truth is a defense", "opinion", "puffery", "consent", "privilege", "punitive damages", "lawsuit"]
    ],
    remedies: ["retract false statements and publish a correction", "verify claims before publishing", "set a policy for online and public statements", "consult counsel before responding to a claim"],
    remedyKeys: ["retract", "correction", "apology", "verify facts", "fact check", "social media policy", "consult counsel", "cease and desist", "remove the post", "train employees", "document evidence", "truthful statements", "settle"]
  },
  {
    id: "agency-authority",
    name: "Agency and Authority",
    canonical: ["agency relationship", "principal and agent", "actual authority", "apparent authority", "express authority", "implied authority", "ratification", "respondeat superior", "scope of employment", "fiduciary duty", "duty of loyalty", "independent contractor", "vicarious liability", "employer liability"],
    colloquial: ["acting on behalf of the company", "employee made the deal for the boss", "did they have permission to sign", "the manager promised it", "it was on the job", "contractor versus employee", "company is responsible for what staff do", "went beyond their role", "speaking for the business", "salesperson's promise"],
    elements: ["identify the principal and agent", "determine the type and scope of authority", "decide who is bound or liable", "state the agent's duties"],
    elementKeys: [
      ["agent", "principal", "agency", "on behalf of", "representative", "acting for", "employee", "contractor"],
      ["authority", "actual authority", "apparent authority", "permission", "authorized", "scope of employment", "scope of their job", "ratify"],
      ["bound", "liable", "responsible", "vicarious", "company is responsible", "personally liable", "respondeat superior"],
      ["fiduciary", "loyalty", "duty", "obey", "disclose", "act in the best interest"]
    ],
    remedies: ["define each agent's authority in writing", "give notice to third parties of limits on authority", "supervise and train agents", "ratify or repudiate unauthorized acts promptly"],
    remedyKeys: ["written authority", "define authority", "job description", "limits on authority", "approval process", "supervise", "train", "ratify", "repudiate", "notify third parties", "written agreement", "classify correctly", "sign-off", "power of attorney"]
  },
  {
    id: "employment-law-discrimination",
    name: "Employment Law and Discrimination",
    canonical: ["title vii", "equal employment opportunity", "eeoc", "disparate treatment", "disparate impact", "sexual harassment", "hostile work environment", "retaliation", "reasonable accommodation", "americans with disabilities act", "age discrimination in employment act", "protected class", "fair labor standards act", "family and medical leave act", "equal pay act", "wrongful termination", "constructive discharge", "workers compensation", "affirmative action"],
    colloquial: ["treated unfairly because of their race", "passed over because of age", "harassed at work", "fired for complaining", "paid less for the same job", "discriminated against", "boss made inappropriate comments", "not hiring because of gender", "pregnant employee let go", "overtime they didn't get paid", "wage and hour", "unfair firing", "unequal treatment", "disabled employee"],
    elements: ["identify the protected class or right at issue", "show the discriminatory or unlawful act", "state employer liability and agency enforcement", "recommend corrective and preventive action"],
    elementKeys: [
      ["protected class", "race", "gender", "sex", "religion", "age", "disability", "national origin"],
      ["discrimination", "harassment", "retaliation", "hostile", "unequal pay", "wrongful termination", "overtime", "unpaid wages"],
      ["liable", "eeoc", "lawsuit", "fines", "back pay", "damages", "employer is responsible", "department of labor"],
      ["policy", "training", "investigate", "complaint process", "accommodation", "reinstate", "discipline"]
    ],
    remedies: ["investigate the complaint promptly and document it", "adopt and train staff on an anti-discrimination and harassment policy", "provide reasonable accommodation or correct pay", "discipline offenders and protect complainants from retaliation"],
    remedyKeys: ["investigate", "hr complaint", "anti-discrimination policy", "harassment policy", "training", "reasonable accommodation", "back pay", "reinstate", "discipline", "no retaliation", "audit pay", "document", "diversity training", "hotline"]
  },
  {
    id: "at-will-employment",
    name: "At-Will Employment and Termination",
    canonical: ["at-will employment", "employment contract", "wrongful discharge", "implied contract", "public policy exception", "good faith and fair dealing", "just cause", "non-compete agreement", "covenant not to compete", "severance", "progressive discipline", "layoff", "termination for cause", "exit interview", "employee handbook"],
    colloquial: ["can fire anyone any time", "let them go", "fired without warning", "no contract so they can quit or be fired", "laid off a bunch of people", "documenting performance problems", "two weeks notice", "they signed a non-compete", "they can't work for a competitor", "paper trail before firing", "terminating the employee"],
    elements: ["state the at-will default rule", "identify exceptions such as discrimination, retaliation or contract", "explain documentation and process", "state exposure if termination is wrongful"],
    elementKeys: [
      ["at-will", "at will", "any time", "any reason", "without cause", "can be fired"],
      ["exception", "retaliation", "discrimination", "public policy", "implied contract", "employment contract", "handbook promise"],
      ["document", "paper trail", "warning", "progressive discipline", "performance review", "notice", "severance", "exit interview"],
      ["wrongful termination", "lawsuit", "back pay", "reinstatement", "liable", "damages"]
    ],
    remedies: ["document performance issues and warnings before termination", "follow a written progressive discipline policy", "review terminations with HR and counsel", "use clear written agreements for non-compete and severance"],
    remedyKeys: ["document performance", "written warning", "progressive discipline", "hr review", "review with counsel", "handbook", "severance agreement", "exit interview", "notice period", "consistent policy", "performance improvement plan", "written agreement", "non-compete agreement"]
  },
  {
    id: "workplace-safety-osha",
    name: "Workplace Safety and OSHA",
    canonical: ["osha", "occupational safety and health administration", "workplace safety", "hazard communication", "safety data sheet", "personal protective equipment", "workers compensation", "safety inspection", "lockout tagout", "ergonomics", "whistleblower protection", "incident reporting", "safety training", "emergency action plan"],
    colloquial: ["someone got hurt on the job", "unsafe working conditions", "no safety gear", "machine without guards", "slippery floor", "fire exits blocked", "safety rules were ignored", "accident at work", "report the hazard", "hard hats and goggles", "emergency drill", "injured employee", "dangerous equipment"],
    elements: ["identify the hazard or regulation", "state employer duties and employee rights", "state penalties and liability", "describe prevention, reporting and response"],
    elementKeys: [
      ["hazard", "unsafe", "osha", "safety regulation", "dangerous", "health and safety", "violation"],
      ["employer must", "employee rights", "right to a safe workplace", "report", "refuse unsafe work", "duty"],
      ["fine", "penalty", "inspection", "workers comp", "lawsuit", "citation", "shut down"],
      ["training", "protective equipment", "safety gear", "drill", "incident report", "emergency plan", "safety committee"]
    ],
    remedies: ["fix the hazard and provide protective equipment", "train employees on safety procedures and equipment", "report and document accidents promptly", "run regular safety inspections and drills"],
    remedyKeys: ["fix the hazard", "protective equipment", "safety gear", "safety training", "incident report", "report to osha", "inspections", "drills", "safety committee", "emergency plan", "maintenance", "safety signs", "first aid", "no retaliation"]
  },
  {
    id: "privacy-data-protection",
    name: "Privacy and Data Protection",
    canonical: ["data privacy", "data breach", "personally identifiable information", "gdpr", "ccpa", "hipaa", "coppa", "privacy policy", "informed consent", "data security", "encryption", "breach notification law", "identity theft", "access controls", "data minimization", "cybersecurity"],
    colloquial: ["customer information got leaked", "hackers got in", "stolen personal info", "tracking people without telling them", "selling customer data", "we collect names and emails", "they never agreed to share their info", "lost laptop with data", "weak passwords", "someone accessed records they shouldn't", "keeping customer data safe", "spying on employees", "opt out"],
    elements: ["identify what data and which law applies", "describe the risk or breach", "state notification and legal duties", "recommend safeguards"],
    elementKeys: [
      ["personal information", "customer data", "pii", "data", "records", "gdpr", "ccpa", "hipaa"],
      ["breach", "leak", "hack", "stolen", "unauthorized access", "exposed", "identity theft", "cyberattack"],
      ["notify", "notification", "duty", "consent", "fines", "penalties", "lawsuit", "legal obligation"],
      ["encrypt", "password", "access control", "policy", "training", "audit", "security", "firewall"]
    ],
    remedies: ["notify affected customers and regulators as the law requires", "encrypt data and restrict access to those who need it", "publish a clear privacy policy and get consent", "train employees and audit security regularly"],
    remedyKeys: ["notify customers", "notify regulators", "encrypt", "encryption", "access controls", "need to know", "privacy policy", "consent", "opt in", "two-factor", "multi-factor", "security audit", "training", "credit monitoring"]
  },
  {
    id: "intellectual-property",
    name: "Intellectual Property",
    canonical: ["intellectual property", "patent", "trademark", "copyright", "trade secret", "trade dress", "licensing", "infringement", "fair use", "work made for hire", "non-disclosure agreement", "counterfeit", "digital millennium copyright act", "cease and desist", "royalty", "uspto", "service mark"],
    colloquial: ["copied our logo", "used our brand name", "stole our idea", "ripped off the design", "used a song without permission", "knockoff", "pirated software", "our recipe is secret", "the invention is ours", "they used our photos", "fake copies", "who owns what the employee made", "protect our name", "borrowed content without credit"],
    elements: ["identify the type of IP at stake", "show ownership and protection status", "identify infringement or misuse", "state enforcement and remedy"],
    elementKeys: [
      ["patent", "trademark", "copyright", "trade secret", "logo", "brand name", "invention", "slogan"],
      ["register", "registered", "own", "ownership", "uspto", "protected", "work for hire", "license"],
      ["infringement", "infringe", "copied", "stole", "counterfeit", "without permission", "unauthorized use", "knockoff"],
      ["cease and desist", "lawsuit", "damages", "injunction", "license", "royalty", "take down", "settle"]
    ],
    remedies: ["send a cease and desist letter", "register trademarks, copyrights or patents", "use nondisclosure and work-for-hire agreements", "license the property on written terms"],
    remedyKeys: ["cease and desist", "register", "trademark it", "file a patent", "copyright registration", "nda", "non-disclosure", "work for hire", "license agreement", "licensing", "royalty", "take down notice", "monitor", "watermark"]
  },
  {
    id: "consumer-protection-ftc",
    name: "Consumer Protection and FTC",
    canonical: ["consumer protection", "federal trade commission", "ftc act", "unfair or deceptive acts or practices", "deceptive advertising", "truth in advertising", "truth in lending act", "fair credit reporting act", "fair debt collection practices act", "cooling-off rule", "consumer financial protection bureau", "bait and switch", "false advertising", "state attorney general", "consumer fraud", "labeling laws"],
    colloquial: ["misleading customers", "hidden fees", "fine print they never saw", "ad promised something else", "fake sale price", "tricked buyers", "customer got ripped off", "false claims on the label", "unfair to shoppers", "deceptive", "subscription they couldn't cancel", "made-in-usa claim not true"],
    elements: ["identify the unfair or deceptive practice", "name the governing law or agency", "state the consumer harm", "state penalties and corrective action"],
    elementKeys: [
      ["deceptive", "misleading", "false advertising", "bait and switch", "hidden fees", "unfair practice", "fine print", "untrue claim"],
      ["ftc", "federal trade commission", "attorney general", "cfpb", "consumer protection law", "truth in advertising", "truth in lending"],
      ["consumer", "customer harmed", "customers lost", "ripped off", "refund", "deceived", "misled"],
      ["fine", "penalty", "injunction", "corrective advertising", "refunds", "lawsuit", "consent order"]
    ],
    remedies: ["correct or pull misleading ads", "disclose all fees and terms clearly", "refund affected customers", "have legal review ads and labels before release"],
    remedyKeys: ["correct the ad", "pull the ad", "disclose fees", "clear terms", "transparent pricing", "refund", "substantiate claims", "legal review", "compliance review", "train sales staff", "truthful", "corrective advertising", "easy cancellation", "clear labeling"]
  },
  {
    id: "antitrust-competition",
    name: "Antitrust and Competition Law",
    canonical: ["antitrust", "sherman act", "clayton act", "price fixing", "bid rigging", "monopoly", "monopolization", "restraint of trade", "market allocation", "anticompetitive", "merger review", "price discrimination", "predatory pricing", "exclusive dealing", "tying arrangement", "robinson-patman act", "collusion"],
    colloquial: ["competitors agreed on prices", "got together to set prices", "squeezing out competition", "undercutting to drive rivals out", "controls the whole market", "too big and buying every rival", "agreed not to compete", "splitting up territories", "rigged the bids", "fixing prices"],
    elements: ["identify the anticompetitive conduct", "name the law and enforcer", "state harm to competition and consumers", "state penalties and compliance steps"],
    elementKeys: [
      ["price fixing", "monopoly", "collusion", "bid rigging", "restraint of trade", "anticompetitive", "merger", "agree on prices"],
      ["sherman act", "clayton act", "ftc", "department of justice", "doj", "antitrust law"],
      ["consumers", "higher prices", "competition", "less choice", "market power", "small competitors"],
      ["fine", "prison", "treble damages", "breakup", "penalties", "compliance program", "competition law counsel"]
    ],
    remedies: ["stop any agreement with competitors on price or markets", "set up an antitrust compliance policy and training", "get legal review before mergers or exclusive deals", "price independently and document the business reason"],
    remedyKeys: ["stop the agreement", "compliance program", "training", "antitrust counsel", "legal review", "price independently", "document business reasons", "avoid contact with competitors", "report to authorities", "leniency", "merger approval", "compete fairly"]
  },
  {
    id: "business-ownership-forms",
    name: "Forms of Business Ownership",
    canonical: ["sole proprietorship", "general partnership", "limited partnership", "limited liability company", "llc", "corporation", "s corporation", "c corporation", "franchise", "cooperative", "limited liability", "unlimited liability", "double taxation", "pass-through taxation", "articles of incorporation", "operating agreement", "partnership agreement", "piercing the corporate veil", "shareholders", "board of directors"],
    colloquial: ["owner is personally on the hook", "protect personal assets", "who owns the business", "how should we set up the company", "splitting the profits", "partners disagree", "one person runs it", "incorporate", "going from a small shop to a corporation", "taxed twice", "limited personal risk", "buying a franchise"],
    elements: ["compare the ownership forms", "weigh liability and taxes", "weigh control, cost and continuity", "recommend the best form for the facts"],
    elementKeys: [
      ["sole proprietorship", "partnership", "llc", "corporation", "franchise", "s corp", "types of ownership", "cooperative"],
      ["liability", "personally liable", "personal assets", "limited liability", "unlimited liability", "taxes", "double taxation", "pass-through"],
      ["control", "ownership", "raise capital", "investors", "continuity", "cost to set up", "paperwork", "decision making"],
      ["recommend", "best option", "should form", "we suggest", "switch to", "convert to"]
    ],
    remedies: ["form an LLC or corporation to limit personal liability", "write a partnership or operating agreement covering roles and exits", "keep business and personal finances separate", "consult an attorney and accountant before choosing a structure"],
    remedyKeys: ["form an llc", "incorporate", "operating agreement", "partnership agreement", "separate finances", "separate accounts", "consult an attorney", "consult an accountant", "buy-sell agreement", "register the business", "limit liability", "restructure", "business insurance"]
  },
  {
    id: "bankruptcy-debtor-creditor",
    name: "Bankruptcy and Debtor-Creditor Law",
    canonical: ["bankruptcy", "chapter 7", "chapter 11", "chapter 13", "secured creditor", "unsecured creditor", "collateral", "lien", "security interest", "default", "garnishment", "automatic stay", "discharge of debt", "fair debt collection practices act", "insolvency", "foreclosure", "repossession", "priority of claims"],
    colloquial: ["can't pay the bills", "owes us money", "the company is going under", "behind on payments", "they took the equipment back", "collections", "debt we can't pay", "restructure the debt", "closing down and selling off assets", "who gets paid first", "wages garnished", "loan default"],
    elements: ["identify debtor and creditor and the type of debt", "state creditor rights such as collateral and liens", "describe debtor options including bankruptcy", "state the consequences and priorities"],
    elementKeys: [
      ["debtor", "creditor", "owes", "debt", "loan", "secured", "unsecured", "borrower"],
      ["collateral", "lien", "security interest", "repossess", "garnish", "collections", "foreclose"],
      ["bankruptcy", "chapter 7", "chapter 11", "restructure", "payment plan", "negotiate with creditors", "liquidate"],
      ["discharge", "credit score", "priority", "who gets paid first", "assets sold", "consequences", "stay"]
    ],
    remedies: ["negotiate a payment plan or restructure the debt", "perfect security interests in writing for collateral", "consult a bankruptcy attorney before filing", "follow debt collection laws when pursuing payment"],
    remedyKeys: ["payment plan", "restructure", "negotiate with creditors", "refinance", "perfect the lien", "collateral", "bankruptcy attorney", "file chapter", "debt consolidation", "cut costs", "credit check", "collection agency", "demand letter", "written loan agreement"]
  },
  {
    id: "securities-regulation",
    name: "Securities Regulation and Investor Protection",
    canonical: ["securities law", "sec", "securities and exchange commission", "insider trading", "securities fraud", "prospectus", "initial public offering", "disclosure requirements", "sarbanes-oxley act", "accredited investor", "private placement", "material nonpublic information", "fiduciary duty to shareholders", "dodd-frank act", "proxy statement", "shareholder lawsuit"],
    colloquial: ["selling shares to investors", "trading on inside information", "told a friend about the merger before it was public", "lied to investors", "going public", "cooking the books", "misleading financial reports", "raising money from investors", "tips about the stock", "shareholders were misled"],
    elements: ["identify the security and the conduct", "state the disclosure or trading rule", "state regulator and penalties", "recommend compliance controls"],
    elementKeys: [
      ["stock", "shares", "securities", "investors", "ipo", "going public", "bonds", "equity"],
      ["insider trading", "inside information", "nonpublic", "disclosure", "fraud", "misstatement", "misleading investors", "accurate reports"],
      ["sec", "regulator", "fines", "prison", "penalties", "sarbanes-oxley", "lawsuit", "sanctions"],
      ["compliance", "controls", "audit", "blackout period", "code of ethics", "register", "full disclosure", "independent audit"]
    ],
    remedies: ["disclose material information accurately and on time", "adopt insider trading and blackout policies", "register or qualify the offering properly", "use independent audits and internal controls"],
    remedyKeys: ["disclose", "full disclosure", "insider trading policy", "blackout period", "register the offering", "sec filing", "independent audit", "internal controls", "compliance officer", "correct the report", "restate", "audit committee", "securities counsel"]
  },
  {
    id: "environmental-regulation",
    name: "Environmental Regulation",
    canonical: ["environmental law", "environmental protection agency", "epa", "clean air act", "clean water act", "hazardous waste", "superfund", "cercla", "environmental impact statement", "emissions standards", "pollution permit", "toxic waste disposal", "remediation", "sustainability", "carbon footprint", "environmental compliance", "greenwashing"],
    colloquial: ["dumping waste", "polluting the river", "smoke from the factory", "chemical spill", "cleanup costs", "going green", "eco friendly claims", "harming the environment", "dirty air", "runoff into the water", "too much emissions", "recycling program", "carbon emissions"],
    elements: ["identify the environmental harm or regulated activity", "name the law or agency", "state liability, fines and cleanup duties", "recommend compliance and prevention"],
    elementKeys: [
      ["pollution", "waste", "emissions", "contamination", "spill", "hazardous", "toxic", "chemicals"],
      ["epa", "clean air act", "clean water act", "superfund", "permit", "regulation", "environmental law"],
      ["fine", "cleanup", "liable", "penalty", "remediation", "lawsuit", "shut down", "cost"],
      ["reduce", "recycle", "permit", "monitor", "green", "sustainable", "dispose properly", "audit"]
    ],
    remedies: ["stop the discharge and clean up the contamination", "obtain and follow required permits", "adopt waste reduction and recycling practices", "run an environmental compliance audit"],
    remedyKeys: ["clean up", "stop the discharge", "obtain permits", "environmental audit", "recycle", "reduce waste", "dispose properly", "report the spill", "monitor emissions", "sustainable practices", "pollution controls", "switch to cleaner", "compliance plan", "offset"]
  },
  {
    id: "international-trade-law",
    name: "International Trade, Import/Export and Customs",
    canonical: ["import export law", "tariff", "quota", "embargo", "trade sanctions", "export license", "customs duties", "customs declaration", "customs broker", "free trade agreement", "usmca", "world trade organization", "letter of credit", "incoterms", "harmonized tariff schedule", "export controls", "dumping", "trade barrier", "foreign corrupt practices act", "bribery"],
    colloquial: ["selling overseas", "shipping across the border", "taxes on imports", "goods stuck at customs", "banned from exporting", "paying a bribe to get the contract", "payment to a foreign official", "doing business in another country", "foreign laws", "importing from abroad", "customs paperwork", "trade war", "greasing the wheels"],
    elements: ["identify the trade activity and countries involved", "name the applicable rule such as tariff, license or FCPA", "state the legal and financial consequence", "recommend compliance steps"],
    elementKeys: [
      ["import", "export", "overseas", "foreign", "cross-border", "international", "customs", "country"],
      ["tariff", "quota", "embargo", "license", "sanctions", "fcpa", "bribery", "trade agreement"],
      ["fine", "seized", "delay", "penalty", "prison", "cost", "ban", "lost market"],
      ["customs broker", "compliance", "research", "legal counsel", "documentation", "licensing", "due diligence"]
    ],
    remedies: ["hire a customs broker and file the correct paperwork", "obtain required export or import licenses", "adopt an anti-bribery policy and train staff", "research the destination country's rules before shipping"],
    remedyKeys: ["customs broker", "paperwork", "license", "anti-bribery policy", "compliance training", "research the country", "trade counsel", "letter of credit", "incoterms", "due diligence", "local partner", "decline the payment", "report", "screen partners"]
  },
  {
    id: "dispute-resolution",
    name: "Dispute Resolution and Litigation",
    canonical: ["alternative dispute resolution", "arbitration", "binding arbitration", "mediation", "negotiation", "litigation", "settlement", "small claims court", "class action", "discovery", "statute of limitations", "jurisdiction and venue", "arbitration clause", "forum selection clause", "injunction", "summons and complaint", "appeal", "trial", "burden of proof"],
    colloquial: ["take it to court", "sue them", "settle out of court", "bring in a neutral third party", "work it out without a lawsuit", "lawsuit would be too expensive", "let a judge decide", "a mediator", "file a claim", "get a lawyer", "talk it out first", "cheaper than going to court", "private judge"],
    elements: ["identify the dispute and the options", "compare negotiation, mediation, arbitration and litigation", "weigh cost, time, confidentiality and relationship", "recommend a path and next step"],
    elementKeys: [
      ["dispute", "conflict", "disagreement", "claim", "legal issue", "options", "ways to resolve"],
      ["mediation", "arbitration", "litigation", "negotiate", "settlement", "court", "small claims", "adr"],
      ["cost", "expensive", "time", "private", "confidential", "relationship", "binding", "faster"],
      ["recommend", "first step", "start with", "we suggest", "best path", "next step", "attempt to settle"]
    ],
    remedies: ["negotiate directly and propose a settlement", "use mediation before arbitration or court", "add an arbitration or dispute clause to contracts", "preserve evidence and consult counsel before filing suit"],
    remedyKeys: ["negotiate", "settlement offer", "mediation", "mediator", "arbitration clause", "arbitrate", "small claims court", "consult counsel", "preserve evidence", "demand letter", "alternative dispute resolution", "dispute clause", "file suit", "hire an attorney"]
  },
  {
    id: "legal-system-sources-of-law",
    name: "Legal System, Sources of Law and Courts",
    canonical: ["sources of law", "constitutional law", "statutory law", "common law", "case law", "precedent", "stare decisis", "federal and state courts", "jurisdiction", "trial court", "court of appeals", "supreme court", "civil law", "criminal law", "procedural law", "substantive law", "regulations", "preemption", "plaintiff and defendant", "uniform laws"],
    colloquial: ["what law applies", "which court would hear it", "federal versus state", "who makes the rules", "the judge's earlier ruling", "civil versus criminal", "is it a crime or just a lawsuit", "where do you file", "the court decides", "the law says", "the constitution protects", "appeal the decision"],
    elements: ["identify the source of the governing law", "identify the proper court or jurisdiction", "explain civil versus criminal or procedural steps", "apply it to the facts"],
    elementKeys: [
      ["constitution", "statute", "common law", "regulation", "case law", "precedent", "source of law", "law comes from"],
      ["federal court", "state court", "jurisdiction", "trial court", "appeals", "supreme court", "venue"],
      ["civil", "criminal", "plaintiff", "defendant", "burden of proof", "complaint", "trial", "procedure"],
      ["applies here", "in this case", "so the", "therefore", "this means"]
    ],
    remedies: ["consult an attorney to confirm which law and court apply", "follow filing deadlines and procedural rules", "keep records to support the claim", "monitor changes in statutes and regulations"],
    remedyKeys: ["consult an attorney", "legal counsel", "file on time", "statute of limitations", "keep records", "follow procedure", "check the law", "legal research", "monitor changes", "compliance officer", "hire a lawyer", "legal review"]
  },
  {
    id: "administrative-law-regulation",
    name: "Administrative Law and Government Agencies",
    canonical: ["administrative law", "administrative agency", "rulemaking", "federal register", "agency enforcement", "licensing board", "regulatory compliance", "regulation", "inspection", "cease and desist order", "administrative hearing", "delegation of authority", "regulatory agency", "government oversight", "permit", "compliance audit"],
    colloquial: ["the government agency can fine us", "inspectors came by", "need a permit", "government rules we have to follow", "regulators", "license to operate", "the agency issued a rule", "audit from the government", "red tape", "agency investigation", "operating license"],
    elements: ["identify the agency and its authority", "describe the rule or permit at issue", "state enforcement and penalties", "recommend compliance"],
    elementKeys: [
      ["agency", "osha", "ftc", "epa", "sec", "fda", "eeoc", "department of"],
      ["rule", "regulation", "permit", "license", "inspection", "compliance requirement"],
      ["fine", "penalty", "enforcement", "hearing", "shut down", "revoke", "order"],
      ["comply", "audit", "stay current", "register", "compliance officer", "appeal"]
    ],
    remedies: ["obtain and renew all required permits and licenses", "assign a compliance officer to track regulations", "cooperate with inspections and correct findings", "appeal an agency order through the proper process if warranted"],
    remedyKeys: ["permits", "licenses", "renew", "compliance officer", "compliance audit", "cooperate with inspectors", "correct violations", "appeal", "stay current", "regulatory counsel", "register with", "self-report", "training"]
  },
  {
    id: "compliance-spirit-of-law",
    name: "Legal Compliance and Spirit of the Law",
    canonical: ["legal compliance", "spirit of the law", "letter of the law", "intent of the law", "regulatory compliance", "compliance program", "due diligence", "corporate governance", "self-reporting", "compliance officer", "good faith compliance", "gray area", "loophole", "culture of compliance"],
    colloquial: ["technically legal", "just follow the rules", "find a loophole", "do the right thing even if it's allowed", "what the law was meant to do", "meets the minimum", "going beyond what's required", "skirting the rules", "everyone else bends the rules", "legal but not right", "gray area", "stay on the right side of the law"],
    elements: ["state the letter of the law", "state the purpose or intent behind it", "explain the risk of only meeting the minimum", "recommend a compliance approach"],
    elementKeys: [
      ["letter of the law", "legally required", "what the law says", "technically legal", "minimum", "regulation requires"],
      ["spirit", "intent", "purpose of the law", "meant to", "why the law exists", "protect"],
      ["loophole", "gray area", "reputation", "lawsuit", "fines", "trust", "risk"],
      ["compliance program", "go beyond", "ask legal", "policy", "train", "document", "self-report"]
    ],
    remedies: ["follow the purpose of the law, not just the minimum wording", "set up a compliance program and training", "ask legal counsel about gray areas before acting", "self-correct and document corrections"],
    remedyKeys: ["follow the intent", "compliance program", "training", "ask legal", "consult counsel", "code of conduct", "document", "audit", "self-report", "go beyond the minimum", "policy review", "compliance officer", "ethics hotline"]
  },
  {
    id: "legal-risks-liability",
    name: "Legal Issues and Liability Exposure",
    canonical: ["legal liability", "limited liability", "legal risk", "indemnification", "indemnity clause", "limitation of liability", "waiver and release", "insurance coverage", "legal exposure", "duty to the public", "reasonable care", "compliance with laws", "contractual liability", "legal audit", "legal counsel"],
    colloquial: ["could get sued", "who is on the hook", "legal trouble", "exposure", "we could lose a lot", "cover ourselves", "protect the company legally", "liability waiver", "legal headache", "what could go wrong legally", "fines and lawsuits", "be responsible for the damage"],
    elements: ["identify the legal issues present", "identify who is liable and the exposure", "weigh likelihood and cost", "recommend protection"],
    elementKeys: [
      ["legal issue", "law", "regulation", "contract", "tort", "liability", "legal problem"],
      ["liable", "responsible", "on the hook", "exposure", "sued", "lawsuit", "fine"],
      ["cost", "likelihood", "damages", "reputation", "impact", "severity"],
      ["insurance", "waiver", "indemnify", "policy", "counsel", "protect", "compliance"]
    ],
    remedies: ["consult legal counsel on the main exposures", "carry appropriate liability insurance", "use contracts with indemnity and limitation clauses", "adopt compliance policies and training"],
    remedyKeys: ["legal counsel", "liability insurance", "insurance", "indemnity clause", "waiver", "release form", "contract language", "compliance policy", "training", "legal review", "risk assessment", "document", "incorporate"]
  },
  {
    id: "digital-communications-risk",
    name: "Digital Communications and Social Media Risk",
    canonical: ["social media policy", "electronic communications policy", "e-discovery", "email retention", "digital footprint", "personal brand", "online reputation", "cyber liability", "phishing", "acceptable use policy", "records retention", "employee monitoring", "defamation online", "social engineering", "digital assets"],
    colloquial: ["posted something online", "that email can be used against us", "employee tweeted", "screenshots", "reply all mistake", "personal account versus company account", "texting about work", "went viral", "bad review online", "clicked a link", "using company email for personal stuff", "oversharing online"],
    elements: ["identify the digital channel and risk", "explain legal or reputational exposure", "distinguish business and personal use", "recommend policy and controls"],
    elementKeys: [
      ["email", "text", "chat", "social media", "post", "online", "digital", "messages"],
      ["lawsuit", "evidence", "reputation", "leak", "confidential", "defamation", "viral", "discoverable"],
      ["personal", "business use", "professional", "separate", "personal account", "company account"],
      ["policy", "training", "monitor", "approval", "retention", "privacy settings", "think before posting"]
    ],
    remedies: ["adopt a written social media and email policy", "train employees on professional online conduct", "separate business and personal accounts", "set message retention and review rules"],
    remedyKeys: ["social media policy", "email policy", "training", "separate accounts", "approval before posting", "monitor", "respond quickly", "retention policy", "privacy settings", "think before posting", "professional tone", "delete the post", "security awareness", "spam filter"]
  },
  // ================= ETHICS =================
  {
    id: "ethics-codes-of-conduct",
    name: "Business Ethics and Codes of Conduct",
    canonical: ["business ethics", "code of ethics", "code of conduct", "ethical standards", "ethical culture", "ethics policy", "ethics training", "ethics hotline", "ethics officer", "professional standards", "stakeholder interests", "integrity", "accountability", "tone at the top", "ethical behavior", "ethical misconduct"],
    colloquial: ["do the right thing", "what is right versus what is allowed", "everyone knows the rules here", "set the example", "company values", "not who we are", "sleep at night", "looks bad if it got out", "what would the headline say", "fair to everyone", "be honest", "cutting corners", "company rules for behavior"],
    elements: ["name the ethical issue and the values at stake", "identify who is affected", "tie the answer to a code, policy or standard", "recommend a response and prevention"],
    elementKeys: [
      ["ethical issue", "ethics", "wrong", "right thing", "values", "integrity", "honesty", "fairness"],
      ["stakeholders", "customers", "employees", "community", "investors", "affected", "who gets hurt"],
      ["code of conduct", "code of ethics", "policy", "standards", "company values", "rules", "handbook"],
      ["training", "hotline", "discipline", "lead by example", "enforce", "report", "audit", "culture"]
    ],
    remedies: ["write and enforce a clear code of conduct", "train all staff on ethics with real scenarios", "set up an anonymous reporting line", "have leaders model the standards and discipline violations"],
    remedyKeys: ["code of conduct", "code of ethics", "ethics training", "hotline", "anonymous reporting", "lead by example", "discipline", "enforce", "ethics committee", "audit", "open door", "regular review", "company values", "policy"]
  },
  {
    id: "conflict-of-interest",
    name: "Conflicts of Interest",
    canonical: ["conflict of interest", "self-dealing", "related party transaction", "nepotism", "gifts and gratuities", "kickback", "undisclosed relationship", "duty of loyalty", "impartiality", "disclosure of interests", "recusal", "outside employment", "favoritism", "bribe", "appearance of impropriety"],
    colloquial: ["hiring a relative", "my brother's company got the contract", "taking a gift from a vendor", "favoring a friend", "personal gain at the company's expense", "side business with a competitor", "looks like favoritism", "gets a cut", "mixing personal and company interests", "should not be the one deciding", "free tickets from a supplier"],
    elements: ["identify the competing interests", "explain how judgment could be compromised", "state the risk to the company and trust", "recommend disclosure or recusal"],
    elementKeys: [
      ["conflict of interest", "personal interest", "relative", "friend", "family", "side business", "financial interest", "gift"],
      ["bias", "unfair", "favoritism", "compromised", "not objective", "self-dealing", "impartial", "personal gain"],
      ["trust", "reputation", "legal risk", "appearance", "fiduciary", "loyalty", "lawsuit", "fired"],
      ["disclose", "recuse", "step aside", "approval", "policy", "separate", "independent review"]
    ],
    remedies: ["require written disclosure of potential conflicts", "have the conflicted person step aside from the decision", "use independent review or competitive bids", "adopt a gift and relationships policy"],
    remedyKeys: ["disclose", "disclosure form", "recuse", "step aside", "independent review", "competitive bid", "gift policy", "conflict policy", "board approval", "separate duties", "reassign", "arms length", "transparency", "second approval"]
  },
  {
    id: "whistleblowing",
    name: "Whistleblowing and Reporting Misconduct",
    canonical: ["whistleblowing", "whistleblower protection", "reporting misconduct", "retaliation protection", "sarbanes-oxley whistleblower", "internal reporting", "anonymous hotline", "ethics complaint", "chain of command reporting", "protected disclosure", "false claims act", "good faith report", "compliance reporting", "duty to report"],
    colloquial: ["speak up", "blow the whistle", "tell someone about it", "report what they saw", "afraid of getting fired for reporting", "go to the boss", "go over the manager's head", "see something say something", "turn them in", "anonymous tip", "an employee found out about fraud", "keep quiet or report"],
    elements: ["identify the misconduct observed", "weigh duty to report and personal risk", "choose the reporting channel", "protect the reporter from retaliation"],
    elementKeys: [
      ["misconduct", "wrongdoing", "illegal", "violation", "fraud", "unsafe", "unethical", "saw something"],
      ["duty to report", "risk of retaliation", "afraid", "career risk", "loyalty", "conscience", "obligation"],
      ["supervisor", "hr", "compliance", "hotline", "anonymous", "regulator", "chain of command", "go to"],
      ["protect", "no retaliation", "confidential", "legal protection", "whistleblower law", "investigate"]
    ],
    remedies: ["report through the proper internal channel first and document the facts", "protect the reporter from retaliation", "investigate promptly and independently", "provide an anonymous hotline and non-retaliation policy"],
    remedyKeys: ["report it", "speak to hr", "compliance department", "hotline", "anonymous", "document what happened", "non-retaliation policy", "investigate", "independent investigation", "go to the regulator", "keep confidential", "open door policy", "protect the employee", "escalate"]
  },
  {
    id: "corporate-social-responsibility",
    name: "Corporate Social Responsibility",
    canonical: ["corporate social responsibility", "csr", "triple bottom line", "stakeholder theory", "shareholder theory", "sustainability", "philanthropy", "community involvement", "social impact", "fair labor practices", "esg", "ethical sourcing", "green initiatives", "corporate citizenship", "social license", "cause marketing", "reputation management"],
    colloquial: ["giving back to the community", "good corporate citizen", "more than just profit", "people planet profit", "doing good", "treat workers fairly", "help the town we operate in", "donate to charity", "protect the environment", "everyone affected not just owners", "community backlash", "look good but not real", "greenwashing"],
    elements: ["identify the stakeholders affected", "weigh profit against social and environmental impact", "describe the long-term benefit or risk", "recommend a CSR action"],
    elementKeys: [
      ["stakeholders", "community", "employees", "customers", "environment", "society", "shareholders", "suppliers"],
      ["profit", "cost", "trade-off", "balance", "social impact", "responsibility", "triple bottom line"],
      ["reputation", "loyalty", "long term", "brand", "trust", "recruit", "sustainable", "backlash"],
      ["donate", "volunteer", "sustainability program", "fair wages", "ethical sourcing", "partner", "report"]
    ],
    remedies: ["adopt a CSR program tied to company values and community needs", "source from ethical, sustainable suppliers", "measure and publicly report social and environmental impact", "involve employees in community service"],
    remedyKeys: ["csr program", "donate", "volunteer", "community partnership", "sustainable sourcing", "ethical suppliers", "report impact", "reduce emissions", "fair wages", "recycle", "invest in the community", "transparency", "stakeholder input", "measure results"]
  },
  {
    id: "honest-marketing-advertising",
    name: "Honesty in Marketing and Advertising",
    canonical: ["truthful advertising", "deceptive marketing", "substantiation of claims", "endorsement guidelines", "native advertising disclosure", "influencer disclosure", "puffery versus fact", "misleading claims", "comparative advertising", "ethical marketing", "marketing to children", "greenwashing", "fine print disclosure", "testimonial", "false scarcity"],
    colloquial: ["exaggerated the product", "the ad is misleading", "claims we can't back up", "fake testimonials", "paid influencers didn't say it was paid", "hiding the catch", "overpromising", "it's not really natural", "targeting kids", "fake countdown timer", "was that ad honest", "tell customers the truth about the product"],
    elements: ["identify the claim or tactic", "decide whether it is truthful and supported", "identify who could be misled", "recommend an honest alternative"],
    elementKeys: [
      ["claim", "ad", "advertisement", "marketing", "promotion", "slogan", "testimonial", "influencer"],
      ["true", "truthful", "evidence", "proof", "misleading", "exaggerated", "false", "substantiate"],
      ["customers", "consumers", "children", "vulnerable", "misled", "trust", "deceived"],
      ["disclose", "correct", "revise the ad", "honest", "transparent", "fine print", "disclaimer", "review"]
    ],
    remedies: ["revise or pull claims that cannot be proven", "disclose sponsorships and material conditions clearly", "have legal and ethics review ads before launch", "market honestly on real product strengths"],
    remedyKeys: ["revise the ad", "pull the ad", "disclose sponsorship", "clearly disclose", "back up claims", "substantiate", "legal review", "ethics review", "be transparent", "honest marketing", "correct the label", "apologize", "update the website", "test claims"]
  },
  {
    id: "confidentiality-trade-secrets",
    name: "Confidentiality and Trade Secrets",
    canonical: ["confidentiality", "confidential information", "trade secret", "non-disclosure agreement", "proprietary information", "need to know", "information security", "client confidentiality", "attorney-client privilege", "insider information", "data classification", "confidentiality clause", "non-compete", "exit procedures", "breach of confidentiality"],
    colloquial: ["keep it private", "don't share outside the company", "leaked information", "told a competitor", "walked out with the client list", "secret recipe", "loose lips", "shared on social media", "what is said here stays here", "overheard in public", "customer's private details", "taking files to the new job"],
    elements: ["identify what information is confidential", "identify the disclosure or risk", "explain harm and legal duty", "recommend safeguards"],
    elementKeys: [
      ["confidential", "private", "secret", "proprietary", "trade secret", "sensitive", "client information", "customer list"],
      ["leak", "shared", "disclosed", "told", "took", "copied", "overheard", "posted"],
      ["harm", "competitor", "lawsuit", "trust", "legal duty", "breach", "lost clients", "reputation"],
      ["nda", "need to know", "password", "policy", "training", "access", "shred", "exit interview"]
    ],
    remedies: ["require nondisclosure agreements for staff and partners", "limit access on a need-to-know basis", "train employees on handling confidential information", "retrieve information and enforce agreements after a leak"],
    remedyKeys: ["nda", "non-disclosure agreement", "need to know", "restrict access", "password protect", "shred documents", "training", "confidentiality policy", "exit interview", "return company property", "cease and desist", "lock cabinets", "encrypt", "monitor access"]
  },
  {
    id: "ethical-dilemma-decision-making",
    name: "Ethical Dilemmas and Decision-Making",
    canonical: ["ethical dilemma", "ethical decision-making", "ethical framework", "utilitarianism", "rights approach", "justice and fairness", "stakeholder analysis", "moral reasoning", "gray area", "competing obligations", "ethical conflict", "pressure to compromise", "consequences of actions", "ethical principles", "moral responsibility"],
    colloquial: ["torn between two choices", "no easy answer", "what's the right call", "pressure from the boss to bend the rules", "everyone is doing it", "who gets hurt", "short-term gain versus long-term trust", "what if it came out", "the greater good", "hard choice", "would you be okay if it was public", "profit versus principle"],
    elements: ["state the dilemma and the competing values", "identify stakeholders and consequences of each option", "apply an ethical test or principle", "choose and justify a course of action"],
    elementKeys: [
      ["dilemma", "competing", "conflict between", "torn", "gray area", "ethical issue", "pressure"],
      ["stakeholders", "consequences", "who is affected", "harm", "benefit", "short term", "long term", "options"],
      ["principle", "fairness", "greater good", "rights", "golden rule", "public test", "values", "legal and right"],
      ["best option", "we recommend", "should", "decision", "course of action", "justify", "because"]
    ],
    remedies: ["list the options and affected stakeholders before deciding", "check the decision against the code of conduct and law", "consult a supervisor, ethics officer or counsel", "document the decision and the reasons"],
    remedyKeys: ["consider all options", "weigh the consequences", "code of conduct", "talk to supervisor", "ethics officer", "legal advice", "document the decision", "choose the honest option", "stakeholder input", "escalate", "pause", "seek guidance", "second opinion", "public test"]
  },
  {
    id: "integrity-ethical-leadership",
    name: "Integrity and Ethical Leadership",
    canonical: ["integrity", "ethical leadership", "honesty", "role modeling", "trustworthiness", "accountability", "transparency", "fairness", "responsibility", "personal ethics", "moral courage", "credibility", "leading by example", "ethical culture", "respect and dignity"],
    colloquial: ["walk the talk", "do what you say", "own up to mistakes", "tell the truth even when it's hard", "be fair to everyone", "set the tone", "people watch what the boss does", "take the blame", "keep your word", "treat people right", "no double standards", "can be trusted", "admit the mistake"],
    elements: ["name the value at stake", "show how a leader or employee should model it", "explain the effect on trust and culture", "recommend a concrete action"],
    elementKeys: [
      ["honesty", "integrity", "fairness", "responsibility", "accountability", "truthful", "trustworthy"],
      ["lead by example", "model", "role model", "walk the talk", "set the tone", "own up", "admit", "take responsibility"],
      ["trust", "morale", "culture", "respect", "credibility", "reputation", "loyalty"],
      ["apologize", "correct", "disclose", "consistent", "enforce rules", "discipline", "recognize"]
    ],
    remedies: ["admit the mistake openly and correct it", "apply the same rules to every employee", "recognize ethical behavior publicly", "communicate honestly with staff and customers"],
    remedyKeys: ["admit the mistake", "apologize", "take responsibility", "correct it", "apply rules equally", "consistent discipline", "recognize ethical behavior", "communicate openly", "be transparent", "lead by example", "follow through", "keep promises", "regular updates"]
  },
  {
    id: "data-information-ethics",
    name: "Ethics of Information and Data Use",
    canonical: ["data ethics", "ethical use of information", "informed consent", "transparency in data collection", "algorithmic bias", "responsible data mining", "customer data ethics", "accuracy of information", "intellectual honesty", "plagiarism", "ethical considerations in providing information", "misrepresentation of data", "data stewardship", "anonymization", "surveillance"],
    colloquial: ["using customer data without asking", "creepy tracking", "selling people's info", "cherry-picking the numbers", "fudging the data", "hiding bad news", "misleading charts", "copying someone's work", "sharing too much", "profiling customers", "didn't tell users how we use their data", "spin the facts"],
    elements: ["identify the information or data practice", "decide whether it is honest, consented and fair", "identify who could be harmed", "recommend an ethical practice"],
    elementKeys: [
      ["data", "information", "records", "customer data", "analytics", "tracking", "report", "statistics"],
      ["consent", "honest", "accurate", "transparent", "misleading", "fair", "biased", "cherry-pick"],
      ["customers", "harm", "privacy", "trust", "discrimination", "reputation", "legal risk"],
      ["opt in", "disclose", "anonymize", "policy", "verify", "audit", "cite sources", "limit use"]
    ],
    remedies: ["tell people what data is collected and get their consent", "report data and results accurately including bad news", "anonymize or limit data to what is needed", "audit data practices for bias and misuse"],
    remedyKeys: ["get consent", "opt in", "opt out", "privacy notice", "be transparent", "report accurately", "anonymize", "limit data collection", "audit", "verify sources", "cite sources", "data policy", "review for bias", "delete data"]
  },
  {
    id: "ethical-supply-chain-purchasing",
    name: "Ethical Purchasing and Supply Chain",
    canonical: ["ethical sourcing", "supplier code of conduct", "fair trade", "forced labor", "child labor", "sweatshop", "conflict minerals", "supply chain transparency", "vendor due diligence", "fair dealing with suppliers", "anti-bribery in procurement", "sustainable procurement", "labor standards audit", "human rights in supply chain", "modern slavery"],
    colloquial: ["our supplier uses child labor", "cheap factory with bad conditions", "where does the product come from", "paying suppliers fairly", "taking kickbacks from vendors", "look the other way on the factory", "cheapest vendor at any cost", "worker conditions overseas", "sourcing from a bad actor", "the factory fire", "ethical vendors"],
    elements: ["identify the supply chain ethical issue", "identify who is harmed and the company's exposure", "weigh cost against ethical standards", "recommend supplier oversight"],
    elementKeys: [
      ["supplier", "vendor", "factory", "sourcing", "supply chain", "purchasing", "procurement", "overseas"],
      ["child labor", "forced labor", "unsafe", "low wages", "bribery", "kickback", "environment", "human rights"],
      ["reputation", "boycott", "lawsuit", "cost", "price", "brand damage", "customers", "law"],
      ["audit", "supplier code", "inspect", "switch suppliers", "certification", "contract terms", "fair trade", "monitor"]
    ],
    remedies: ["require suppliers to sign a code of conduct", "audit supplier facilities and certifications", "switch to compliant suppliers if violations continue", "pay suppliers fairly and on time"],
    remedyKeys: ["supplier code of conduct", "audit suppliers", "inspect factories", "certification", "fair trade", "switch suppliers", "terminate the contract", "contract terms", "monitor", "traceability", "third party audit", "pay fairly", "supplier training", "transparency"]
  },
  // ================= CUSTOMERS AND COMMUNICATION =================
  {
    id: "customer-relations-service",
    name: "Customer Relations and Service",
    canonical: ["customer service", "customer relations", "customer relationship management", "crm", "customer satisfaction", "customer loyalty", "customer retention", "service orientation", "rapport", "customer experience", "customer needs", "customer feedback", "service recovery", "customer lifetime value", "relationship building", "cultural sensitivity"],
    colloquial: ["keep customers happy", "make the customer feel valued", "go the extra mile", "build trust with clients", "listen to what customers want", "come back again", "word of mouth", "treat every customer well", "personal touch", "follow up with the customer", "customers leave if", "know our customers"],
    elements: ["identify the customer need or relationship issue", "show a service-minded response", "tie it to loyalty and business results", "recommend a follow-up action"],
    elementKeys: [
      ["customer needs", "what customers want", "customer", "client", "expectations", "satisfaction", "preferences"],
      ["listen", "empathy", "respond", "rapport", "friendly", "courteous", "personalized", "go the extra mile"],
      ["loyalty", "retention", "repeat business", "reputation", "referrals", "revenue", "lifetime value"],
      ["follow up", "survey", "feedback", "crm", "train staff", "reward", "check in"]
    ],
    remedies: ["train staff in service skills and empathy", "follow up with customers and collect feedback", "use CRM to track needs and history", "reward loyal customers"],
    remedyKeys: ["train staff", "follow up", "survey", "feedback", "crm", "customer database", "loyalty program", "reward customers", "personalize", "check in", "respond quickly", "service standards", "empower employees", "listen"]
  },
  {
    id: "complaints-difficult-customers",
    name: "Complaints and Difficult Customers",
    canonical: ["customer complaint", "complaint handling", "difficult customer", "service recovery", "de-escalation", "refund policy", "return policy", "escalation procedure", "empathy statement", "resolution", "customer grievance", "apology", "interpret company policy", "win-win solution", "follow-up"],
    colloquial: ["angry customer", "customer is upset", "they want a refund", "yelling at the cashier", "make it right", "listen then fix it", "calm them down", "bad experience", "customer says we ripped them off", "policy says no", "give them a voucher", "what do we tell the customer", "turn a complaint around"],
    elements: ["acknowledge and listen to the complaint", "find the cause and apply policy", "offer a fair resolution", "follow up and prevent repeats"],
    elementKeys: [
      ["listen", "acknowledge", "empathize", "sorry", "understand", "stay calm", "let them vent"],
      ["cause", "policy", "investigate", "what happened", "root cause", "facts", "explain the policy"],
      ["refund", "replace", "exchange", "discount", "credit", "resolve", "fix", "compensate"],
      ["follow up", "prevent", "feedback", "retrain", "change the process", "escalate", "manager"]
    ],
    remedies: ["listen, apologize and acknowledge the issue", "offer a refund, replacement or credit that fits policy", "escalate to a manager when needed", "follow up and fix the root cause"],
    remedyKeys: ["apologize", "listen", "refund", "replacement", "exchange", "store credit", "discount", "escalate to a manager", "follow up", "fix the process", "stay calm", "empower staff", "explain policy", "make it right"]
  },
  {
    id: "brand-promise-image",
    name: "Brand Promise and Company Image",
    canonical: ["brand promise", "brand identity", "brand image", "brand equity", "brand reputation", "company image", "brand consistency", "brand ambassador", "corporate reputation", "value proposition", "brand trust", "employee performance and brand", "crisis communication", "public relations", "brand messaging", "brand damage"],
    colloquial: ["what we stand for", "live up to our promise", "our reputation", "what people think of us", "be consistent with the brand", "employees represent the company", "that hurts our image", "we say one thing and do another", "protect the brand", "customers expect", "public apology", "bad press"],
    elements: ["state the brand promise", "show how actions support or damage it", "explain the effect on trust and sales", "recommend an aligning action"],
    elementKeys: [
      ["brand promise", "brand", "what we stand for", "value proposition", "mission", "reputation", "image"],
      ["employees", "behavior", "actions", "service", "quality", "consistent", "live up to", "contradict"],
      ["trust", "sales", "loyalty", "bad press", "reputation damage", "customers leave", "equity"],
      ["train", "align", "pr", "apology", "communicate", "guidelines", "monitor", "fix"]
    ],
    remedies: ["align employee behavior and products with the brand promise", "train staff on brand standards", "respond quickly and honestly to reputation problems", "monitor customer perception and feedback"],
    remedyKeys: ["align with the brand", "train employees", "brand guidelines", "public apology", "press statement", "pr plan", "monitor reviews", "social listening", "fix the problem", "consistent messaging", "communicate openly", "quality control", "reward good service"]
  },
  {
    id: "communication-verbal-listening",
    name: "Verbal Communication and Listening",
    canonical: ["verbal communication", "active listening", "nonverbal communication", "body language", "communication style", "oral directions", "clarifying questions", "paraphrasing", "tone of voice", "telephone etiquette", "audience awareness", "feedback loop", "barriers to communication", "professional communication", "defending ideas objectively", "cultural communication"],
    colloquial: ["talk it through", "make sure everyone understands", "repeat it back", "ask questions", "read the room", "tone matters", "interrupting", "say it clearly", "what they meant", "misunderstanding", "pick up the phone", "face to face", "listen first", "speak to their level"],
    elements: ["identify the communication need or breakdown", "apply a listening or speaking technique", "adapt to the audience", "confirm understanding"],
    elementKeys: [
      ["communication", "miscommunication", "misunderstanding", "message", "conversation", "talk", "unclear"],
      ["listen", "active listening", "paraphrase", "eye contact", "nonverbal", "tone", "body language", "ask questions"],
      ["audience", "style", "adapt", "language", "jargon", "culture", "formal", "clear"],
      ["confirm", "repeat back", "summarize", "follow up", "clarify", "feedback", "check understanding"]
    ],
    remedies: ["listen actively and paraphrase to confirm", "adapt tone and vocabulary to the audience", "ask clarifying questions", "summarize decisions and next steps out loud"],
    remedyKeys: ["active listening", "paraphrase", "repeat back", "ask clarifying questions", "adapt to the audience", "avoid jargon", "eye contact", "summarize", "follow up", "check understanding", "speak clearly", "take notes", "face to face meeting", "use a professional tone"]
  },
  {
    id: "written-communication",
    name: "Written Communication and Reports",
    canonical: ["written communication", "business writing", "professional email", "business letter", "executive summary", "analytical report", "research report", "persuasive message", "informational message", "inquiry letter", "proofreading", "revising and editing", "formatting", "tone and audience", "data visualization", "infographic", "memo"],
    colloquial: ["write it up", "put it in an email", "send a memo", "keep it short and clear", "proofread", "write to the right audience", "summary at the top", "backed by facts", "use a chart", "follow up in writing", "professional tone", "polite email", "report for the boss"],
    elements: ["identify purpose and audience", "organize and format the message", "edit for clarity and tone", "choose the proper channel and visuals"],
    elementKeys: [
      ["purpose", "audience", "reader", "who is it for", "goal of the message", "target"],
      ["organize", "format", "structure", "headings", "summary", "clear", "concise", "outline"],
      ["edit", "revise", "proofread", "tone", "grammar", "professional", "polite"],
      ["email", "letter", "memo", "report", "chart", "graph", "infographic", "channel"]
    ],
    remedies: ["state purpose and ask up front", "organize with a summary and clear headings", "proofread and edit before sending", "support points with data and visuals"],
    remedyKeys: ["executive summary", "proofread", "edit", "revise", "clear subject line", "concise", "headings", "use charts", "professional tone", "follow up in writing", "templates", "recommendation", "know your audience", "bullet points"]
  },
  {
    id: "presentations-meetings-groups",
    name: "Presentations, Meetings and Group Work",
    canonical: ["oral presentation", "group discussion", "facilitation", "staff meeting", "meeting agenda", "meeting minutes", "problem-solving group", "note-taking", "graphic aids", "brainstorming", "staff communication", "communication channels", "consensus", "visual aids", "workplace communication channel", "delegating roles"],
    colloquial: ["run a meeting", "everyone gets a say", "present to the team", "slides", "bring everyone together", "stay on topic", "take notes", "who is in charge of what", "talk as a group", "huddle", "call a meeting", "pitch to the board", "team check-in", "hear everyone out"],
    elements: ["define the purpose and participants", "structure the discussion or presentation", "encourage participation and capture notes", "end with decisions and actions"],
    elementKeys: [
      ["purpose", "agenda", "goal", "participants", "attendees", "topic", "objective"],
      ["structure", "organize", "slides", "visual", "present", "outline", "time limit", "facilitate"],
      ["participation", "everyone", "input", "ideas", "listen", "brainstorm", "respect", "take notes"],
      ["decision", "action items", "next steps", "minutes", "follow up", "assign", "deadline", "summary"]
    ],
    remedies: ["set an agenda and goal for every meeting", "invite input from all participants", "record minutes and action items", "follow up with owners and deadlines"],
    remedyKeys: ["agenda", "meeting minutes", "action items", "assign owners", "deadline", "invite input", "facilitate", "visual aids", "take notes", "follow up", "summarize decisions", "time limit", "ground rules", "choose the right channel"]
  },
  // ================= ECONOMICS, GLOBAL, FINANCE =================
  {
    id: "economics-supply-demand",
    name: "Supply, Demand, Prices and Competition",
    canonical: ["supply and demand", "price elasticity", "equilibrium price", "scarcity", "economic utility", "economic resources", "factors of production", "competition", "perfect competition", "monopolistic competition", "oligopoly", "price functions", "opportunity cost", "diminishing returns", "productivity", "specialization", "division of labor", "economic goods and services", "market structure"],
    colloquial: ["when prices go up people buy less", "too many sellers", "hard to find so it costs more", "what customers are willing to pay", "competitors undercut us", "raise our prices", "demand dropped", "can't keep up with orders", "making more with the same people", "everyone does one job", "tradeoff", "limited resources", "the market sets the price"],
    elements: ["identify the supply, demand or price factor", "explain direction and cause of the effect", "state the impact on the business", "recommend a pricing, production or competitive response"],
    elementKeys: [
      ["supply", "demand", "price", "scarcity", "competition", "market", "shortage", "surplus"],
      ["increase", "decrease", "shift", "because", "due to", "causes", "elasticity", "opportunity cost"],
      ["profit", "sales", "revenue", "market share", "cost", "productivity", "impact on the company"],
      ["adjust price", "raise price", "lower price", "increase production", "differentiate", "specialize", "efficiency", "invest"]
    ],
    remedies: ["adjust price or output to match demand", "differentiate the product from competitors", "improve productivity through specialization and training", "monitor market conditions regularly"],
    remedyKeys: ["adjust the price", "raise prices", "lower prices", "increase production", "cut production", "differentiate", "improve efficiency", "specialize", "training", "market research", "monitor competitors", "diversify", "promotion", "cut costs"]
  },
  {
    id: "economics-macro-indicators",
    name: "Economic Indicators, Systems and Government Role",
    canonical: ["gross domestic product", "gdp", "inflation", "deflation", "recession", "business cycle", "unemployment rate", "interest rates", "consumer spending", "consumer confidence", "economic systems", "capitalism", "free enterprise", "mixed economy", "fiscal policy", "monetary policy", "taxes", "organized labor", "labor unions", "private enterprise", "economic indicator", "federal reserve"],
    colloquial: ["the economy is slowing down", "prices are going up everywhere", "money is expensive to borrow", "people have less to spend", "times are tough", "boom and bust", "more people out of work", "government sets the rules", "taxes cut into profit", "union negotiation", "rates went up", "downturn", "everything costs more"],
    elements: ["identify the economic indicator or system", "explain what it measures and its direction", "state how it affects business and customers", "recommend how the business should adapt"],
    elementKeys: [
      ["inflation", "gdp", "recession", "unemployment", "interest rate", "consumer spending", "business cycle", "economy"],
      ["rising", "falling", "increase", "decrease", "measures", "means", "because", "slowing"],
      ["costs", "sales", "borrowing", "demand", "hiring", "profit", "prices", "customers spend"],
      ["adapt", "cut costs", "budget", "lock in", "adjust prices", "save", "diversify", "plan ahead"]
    ],
    remedies: ["adjust pricing and budgets as costs and demand change", "reduce debt exposure when rates rise", "diversify products and markets", "monitor indicators and plan for the business cycle"],
    remedyKeys: ["adjust prices", "budget", "cut costs", "lock in rates", "refinance", "diversify", "build cash reserves", "monitor the economy", "hedge", "plan ahead", "scale back", "negotiate with suppliers", "stock up", "forecast"]
  },
  {
    id: "global-business-culture",
    name: "Global Business, Culture and Trade Environment",
    canonical: ["globalization", "global trade", "exchange rates", "trade alliances", "cultural differences", "cross-cultural communication", "political environment", "economic development", "geography and trade", "international business travel", "passport and visa", "foreign direct investment", "currency risk", "outsourcing", "trade agreement", "cultural sensitivity", "global business environment", "offshoring", "emerging markets"],
    colloquial: ["selling in another country", "different customs", "language barrier", "their money is worth less", "business etiquette overseas", "unstable government", "shipping far away", "local partner", "global market", "do things differently there", "what's polite there", "foreign customers", "time zones"],
    elements: ["identify the global factor involved", "explain the cultural, political or economic difference", "state the impact on business", "recommend an adaptation"],
    elementKeys: [
      ["global", "international", "overseas", "foreign", "country", "exchange rate", "trade alliance", "currency"],
      ["culture", "custom", "language", "political", "government", "economy", "geography", "history"],
      ["risk", "cost", "opportunity", "sales", "partner", "market", "delay", "misunderstanding"],
      ["research", "adapt", "local partner", "translator", "training", "hedge currency", "tailor", "respect"]
    ],
    remedies: ["research the target country's culture, politics and rules", "partner with local experts and adapt products", "train staff in cross-cultural communication", "manage currency risk and travel requirements"],
    remedyKeys: ["research the market", "local partner", "adapt the product", "translator", "cultural training", "hedge currency", "learn the customs", "get visas", "tailor marketing", "consult experts", "pilot market", "diversify markets", "respect local customs"]
  },
  {
    id: "business-environment-profit-risk",
    name: "Business Environment, Profit and Business Models",
    canonical: ["business environment", "profit", "profit margin", "factors affecting profit", "business risk", "business model", "business activities", "role of business in society", "organizational design", "small business impact", "adapting to markets", "revenue and expenses", "competitive advantage", "stakeholders", "business ethics in economics", "private enterprise", "profit motive"],
    colloquial: ["how does the company make money", "costs more than we earn", "slim margins", "what could go wrong for the business", "market is changing", "adapt to survive", "who are our competitors", "how the business is set up", "bottom line", "make a profit", "keep up with trends", "business conditions"],
    elements: ["describe the business model or activity", "identify factors affecting profit or risk", "describe the external environment", "recommend how to adapt"],
    elementKeys: [
      ["business model", "how we make money", "revenue", "activities", "products", "customers", "organization", "structure"],
      ["profit", "costs", "expenses", "margin", "risk", "competition", "pricing", "overhead"],
      ["environment", "economy", "regulation", "technology", "trends", "social", "competitors", "market conditions"],
      ["adapt", "innovate", "cut costs", "diversify", "new product", "reposition", "invest", "strategy"]
    ],
    remedies: ["cut unnecessary costs and raise prices where justified", "adapt products to market and technology changes", "diversify revenue and reduce dependence on one customer or supplier", "scan the business environment regularly"],
    remedyKeys: ["cut costs", "raise prices", "adapt", "innovate", "diversify", "new product", "market research", "monitor trends", "competitive analysis", "reposition", "invest", "improve margins", "reduce overhead", "scan the environment"]
  },
  {
    id: "personal-finance-credit",
    name: "Personal Finance, Credit and Budgeting",
    canonical: ["personal budget", "net worth", "credit score", "credit history", "cost of credit", "annual percentage rate", "debt control", "saving and investing", "time value of money", "compound interest", "financial goals", "identity theft protection", "checking account", "bank reconciliation", "pay stub", "income tax", "retirement planning", "insurance", "estate planning", "consumer loan", "charitable giving", "financial services providers", "electronic funds transfer"],
    colloquial: ["live within your means", "pay yourself first", "build up credit", "interest is eating the balance", "put money aside", "emergency fund", "rainy day savings", "paycheck after taxes", "too many credit cards", "check the statement", "watch for fraud", "pay bills on time", "college loans", "save for retirement"],
    elements: ["state the goal or decision", "evaluate cost, interest or risk", "compare options", "recommend a responsible action"],
    elementKeys: [
      ["goal", "budget", "income", "expenses", "savings", "credit", "debt", "net worth"],
      ["interest", "apr", "cost of credit", "fees", "risk", "tax", "compound", "credit score"],
      ["compare", "options", "bank", "credit union", "loan", "invest", "insurance", "alternatives"],
      ["recommend", "should", "pay down", "save", "automate", "track", "monitor", "plan"]
    ],
    remedies: ["build and track a budget", "pay down high-interest debt first", "save and invest consistently", "monitor credit and guard against identity theft"],
    remedyKeys: ["make a budget", "track spending", "pay down debt", "save", "emergency fund", "invest", "pay on time", "monitor credit", "credit freeze", "compare rates", "automate savings", "buy insurance", "reconcile the account", "shred documents"]
  },
  {
    id: "accounting-financial-statements",
    name: "Accounting and Financial Statements",
    canonical: ["accounting", "balance sheet", "income statement", "cash flow statement", "assets and liabilities", "owner's equity", "revenue and expenses", "net income", "operating cash flow", "financial records", "audit", "gaap", "internal controls", "financial reporting", "accounting ethics", "accounting technology", "liquidity", "accounts receivable", "accounts payable", "fraud", "financial information"],
    colloquial: ["where does the money go", "cash coming in and going out", "are we profitable", "books don't add up", "cooking the books", "owe more than we own", "what the numbers say", "running out of cash", "keep good records", "check the numbers", "financial picture", "pay the bills", "money tied up in inventory"],
    elements: ["identify the financial statement or figure", "interpret what the numbers show", "relate it to business health or ethics", "recommend a financial action"],
    elementKeys: [
      ["balance sheet", "income statement", "cash flow", "assets", "liabilities", "equity", "revenue", "expenses"],
      ["shows", "means", "increase", "decrease", "profit", "loss", "cash", "liquidity"],
      ["health", "risk", "ethics", "honest", "accurate", "fraud", "compliance", "investors"],
      ["audit", "controls", "budget", "cut costs", "collect receivables", "records", "software", "reconcile"]
    ],
    remedies: ["keep accurate, timely financial records", "use independent audits and internal controls", "improve cash flow by collecting receivables and managing costs", "correct and disclose reporting errors"],
    remedyKeys: ["accurate records", "audit", "internal controls", "separate duties", "reconcile", "accounting software", "collect receivables", "cut costs", "cash flow forecast", "budget", "correct the error", "restate", "hire an accountant", "review monthly"]
  },
  {
    id: "business-finance-budgeting",
    name: "Business Finance and Budgeting",
    canonical: ["business finance", "budget", "budget variance", "forecasting", "capital", "financing options", "debt versus equity", "return on investment", "cost control", "overhead costs", "operating costs", "break-even analysis", "financial planning", "cost-benefit analysis", "working capital", "financial legal considerations", "profitability", "expense control", "capital budgeting"],
    colloquial: ["can we afford it", "stick to the budget", "where will the money come from", "borrow or bring in investors", "worth the cost", "over budget", "tighten spending", "pays for itself", "how much will it cost", "money problems", "cut back", "spend smart", "cost versus benefit"],
    elements: ["identify the financial decision or shortfall", "estimate costs, benefits and funding", "weigh risk and return", "recommend a financial plan"],
    elementKeys: [
      ["budget", "cost", "expense", "funding", "financing", "capital", "afford", "price tag"],
      ["benefit", "return", "roi", "revenue", "savings", "break even", "payback", "profit"],
      ["risk", "debt", "interest", "cash flow", "tradeoff", "uncertain", "worth it"],
      ["recommend", "plan", "approve", "phase", "loan", "cut", "track", "forecast"]
    ],
    remedies: ["build a budget with a contingency and track variances", "weigh cost against expected return before spending", "choose financing that fits cash flow", "control overhead and employee expenses"],
    remedyKeys: ["set a budget", "track variances", "contingency", "cost-benefit", "break-even", "return on investment", "financing", "loan", "seek investors", "cut expenses", "control overhead", "phase the project", "monitor spending", "forecast"]
  },
  // ================= PEOPLE =================
  {
    id: "human-resources-management",
    name: "Human Resources Management",
    canonical: ["human resources management", "recruitment", "selection", "onboarding", "orientation", "job description", "performance appraisal", "training and development", "compensation and benefits", "employee retention", "turnover", "hr technology", "hris", "employee relations", "succession planning", "diversity and inclusion", "ethics in hr", "staffing", "employee handbook"],
    colloquial: ["hire the right people", "new hire training", "keep good employees", "people keep quitting", "pay and perks", "performance review", "fair hiring", "who do we promote", "bring on new staff", "employee morale", "background check", "hr department", "welcome new employees", "treat staff fairly"],
    elements: ["identify the HR function or problem", "apply fair and legal HR practice", "state impact on morale, retention or risk", "recommend an HR action"],
    elementKeys: [
      ["hiring", "recruit", "onboarding", "orientation", "training", "performance review", "pay", "benefits"],
      ["fair", "legal", "policy", "consistent", "diversity", "ethical", "confidential", "discrimination"],
      ["morale", "retention", "productivity", "cost", "risk", "lawsuit", "engagement", "turnover"],
      ["policy", "handbook", "train", "survey", "mentor", "incentive", "hris", "review process"]
    ],
    remedies: ["use clear job descriptions and fair, documented hiring steps", "provide orientation, training and mentoring", "run regular performance reviews with feedback", "offer competitive pay and development to retain staff"],
    remedyKeys: ["job description", "structured interview", "background check", "orientation", "onboarding", "training", "mentor", "performance review", "feedback", "competitive pay", "benefits", "employee survey", "handbook", "exit interview"]
  },
  {
    id: "team-leadership-motivation",
    name: "Teamwork, Leadership and Motivation",
    canonical: ["leadership", "team building", "teamwork", "motivation", "delegation", "coaching", "mentoring", "recognition and rewards", "shared vision", "consensus building", "collaboration", "leadership styles", "empowerment", "employee engagement", "inspiring others", "power and authority", "accountability", "dignity and respect"],
    colloquial: ["get the team on board", "everyone pulling together", "pat on the back", "give credit", "lead by example", "keep morale up", "teach them how", "share the workload", "make people feel heard", "boss who micromanages", "motivate the staff", "rally everyone", "step up", "pitch in"],
    elements: ["identify the team or leadership challenge", "apply a leadership or motivation technique", "explain the effect on performance and morale", "recommend a concrete action"],
    elementKeys: [
      ["team", "leader", "employees", "staff", "group", "morale", "motivation", "engagement"],
      ["delegate", "coach", "recognize", "reward", "encourage", "vision", "consensus", "empower"],
      ["productivity", "performance", "trust", "turnover", "results", "commitment", "buy-in", "culture"],
      ["recommend", "meeting", "goals", "incentive", "training", "feedback", "recognition program", "team building"]
    ],
    remedies: ["set shared goals and a clear vision", "recognize and reward contributions", "delegate and coach with regular feedback", "build consensus before major changes"],
    remedyKeys: ["shared goals", "vision", "recognize", "reward", "incentive", "delegate", "coach", "mentor", "feedback", "team building", "build consensus", "empower", "one on one", "thank them"]
  },
  {
    id: "conflict-negotiation",
    name: "Conflict Resolution and Negotiation",
    canonical: ["conflict resolution", "negotiation", "mediation", "win-win", "compromise", "collaboration", "assertiveness", "persuasion", "interest-based bargaining", "common ground", "active listening", "third-party facilitator", "negotiating terms", "selling ideas", "consensus", "diplomacy", "de-escalation", "batna"],
    colloquial: ["work it out", "meet in the middle", "both sides give a little", "hear both sides", "calm things down", "get on the same page", "sit down and talk", "bring in a neutral person", "agree to disagree", "convince them", "push back politely", "fight over who is in charge", "sell the idea", "reach a deal"],
    elements: ["identify the parties and their interests", "choose a resolution approach", "communicate and find common ground", "agree and follow up"],
    elementKeys: [
      ["conflict", "disagreement", "parties", "interests", "positions", "tension", "dispute", "both sides"],
      ["negotiate", "mediate", "compromise", "collaborate", "win-win", "assertive", "persuade", "neutral"],
      ["listen", "common ground", "calm", "respect", "ask questions", "understand", "empathy", "objective"],
      ["agree", "agreement", "follow up", "written", "next steps", "deal", "terms", "check back"]
    ],
    remedies: ["meet privately and let each side state its interests", "seek a win-win compromise", "bring in a neutral mediator if talks stall", "put the agreement in writing and follow up"],
    remedyKeys: ["sit down together", "listen to both sides", "find common ground", "compromise", "win-win", "mediator", "neutral third party", "put it in writing", "follow up", "set ground rules", "stay calm", "focus on the problem", "escalate to hr", "negotiate terms"]
  },
  {
    id: "emotional-intelligence",
    name: "Emotional Intelligence and Personal Qualities",
    canonical: ["emotional intelligence", "self-awareness", "self-regulation", "self-control", "empathy", "social skills", "self-esteem", "adaptability", "stress management", "personal bias", "stereotypes", "tolerance for ambiguity", "initiative", "responsibility", "positive attitude", "feedback for growth", "strengths and weaknesses", "personal vision", "work habits", "cultural sensitivity", "achievement orientation"],
    colloquial: ["know yourself", "stay calm under pressure", "put yourself in their shoes", "take responsibility", "own it", "keep a good attitude", "accept feedback", "don't take it personally", "check your assumptions", "bounce back", "stay positive", "handle stress", "take initiative", "be open-minded", "manage your emotions"],
    elements: ["identify the personal quality or emotional challenge", "show awareness of self and others", "apply a constructive response", "describe the benefit to work relationships"],
    elementKeys: [
      ["emotion", "feelings", "stress", "attitude", "bias", "strengths", "weaknesses", "self-aware"],
      ["empathy", "understand others", "perspective", "put yourself in their shoes", "respect", "listen", "culture", "diversity"],
      ["respond", "stay calm", "feedback", "adapt", "take responsibility", "initiative", "positive", "control"],
      ["trust", "relationships", "teamwork", "performance", "growth", "morale", "better results"]
    ],
    remedies: ["seek and act on feedback", "pause and manage emotions before responding", "challenge personal bias and consider other viewpoints", "set personal goals and take initiative"],
    remedyKeys: ["ask for feedback", "reflect", "stay calm", "take a break", "listen", "consider other viewpoints", "challenge bias", "set goals", "take initiative", "own the mistake", "stress management", "be open minded", "practice empathy", "positive attitude"]
  },
  {
    id: "organizational-culture-politics",
    name: "Organizational Culture and Office Politics",
    canonical: ["organizational culture", "corporate culture", "office politics", "turf wars", "political relationships", "culture fit", "values and norms", "chain of command", "informal networks", "cliques", "power dynamics", "culture change", "adapting to culture", "workplace relationships", "organizational structure", "collaborative partnerships"],
    colloquial: ["the way we do things here", "who has the boss's ear", "playing favorites", "departments fighting", "gossip", "everyone has a clique", "fit in", "behind the scenes deals", "territorial", "who really decides", "stay out of the drama", "culture of fear", "toxic workplace"],
    elements: ["describe the culture or political dynamic", "explain its effect on behavior and performance", "identify the problem such as turf wars or favoritism", "recommend a constructive response"],
    elementKeys: [
      ["culture", "values", "norms", "politics", "turf", "clique", "favoritism", "gossip"],
      ["morale", "productivity", "trust", "communication", "silos", "turnover", "behavior", "performance"],
      ["conflict", "unfair", "power", "competition", "department", "chain of command", "pressure", "toxic"],
      ["transparent", "collaborate", "neutral", "leadership", "team building", "shared goals", "communicate", "respect"]
    ],
    remedies: ["set shared goals across departments", "communicate openly and transparently", "stay professional and avoid gossip or sides", "use leadership to reinforce the desired culture"],
    remedyKeys: ["shared goals", "open communication", "transparency", "avoid gossip", "stay professional", "team building", "cross-department meeting", "leadership support", "clarify roles", "follow the chain of command", "build relationships", "reinforce values", "mediate", "fair treatment"]
  },
  // ================= OPERATIONS, QUALITY, RISK =================
  {
    id: "operations-process-supply-chain",
    name: "Operations, Processes and Supply Chain",
    canonical: ["operations management", "business process", "process improvement", "supply chain management", "supply chain collaboration", "logistics", "production", "workflow", "streamlining", "inventory management", "business analysis", "overhead costs", "expense control", "global supply chain", "supply chain disruption", "coordination across departments", "lean", "efficiency", "prioritizing work", "equipment use policy", "just-in-time"],
    colloquial: ["how things get made and delivered", "bottleneck", "shipping delays", "run out of stock", "too much inventory sitting", "slow process", "get it done faster", "wasting time and money", "departments not talking", "supplier is late", "move products to customers", "cut out steps", "one broken link", "keep things running"],
    elements: ["map the process or supply chain step involved", "identify the bottleneck, cost or disruption", "state the effect on cost, quality or delivery", "recommend an operational fix"],
    elementKeys: [
      ["process", "supply chain", "operations", "production", "logistics", "workflow", "inventory", "shipping"],
      ["bottleneck", "delay", "disruption", "waste", "shortage", "overstock", "inefficient", "late"],
      ["customers", "cost", "quality", "delivery time", "profit", "productivity", "lost sales"],
      ["streamline", "automate", "backup supplier", "coordinate", "forecast", "track", "reorder point", "communicate"]
    ],
    remedies: ["map and streamline the process to remove waste", "add backup suppliers and safety stock", "coordinate departments and share information with partners", "track performance metrics and costs"],
    remedyKeys: ["streamline", "map the process", "automate", "backup supplier", "safety stock", "coordinate departments", "share information", "track metrics", "forecast demand", "reorder point", "reduce waste", "cross-train", "use technology", "diversify suppliers"]
  },
  {
    id: "purchasing-vendors",
    name: "Purchasing and Vendor Management",
    canonical: ["purchasing", "procurement", "vendor selection", "vendor evaluation", "bid process", "request for proposal", "purchase order", "reorder", "inventory control", "negotiating with vendors", "supplier relationships", "contract terms with suppliers", "total cost of ownership", "supplier performance", "single sourcing", "types of inventory", "ethical purchasing"],
    colloquial: ["who do we buy from", "get quotes", "compare prices from suppliers", "cheapest isn't always best", "order more stock", "supplier keeps messing up", "negotiate a better price", "reliable supplier", "bulk discount", "we ran out", "check the vendor out", "hold too much stock"],
    elements: ["identify what must be purchased and the need", "compare vendors on price, quality and reliability", "negotiate terms and document the order", "evaluate supplier performance"],
    elementKeys: [
      ["need", "purchase", "supplies", "order", "inventory", "specifications", "budget", "quantity"],
      ["compare", "quotes", "bids", "price", "quality", "reliable", "reputation", "references"],
      ["negotiate", "terms", "contract", "discount", "delivery", "purchase order", "payment terms", "warranty"],
      ["evaluate", "performance", "scorecard", "on time", "defects", "relationship", "switch", "audit"]
    ],
    remedies: ["solicit competitive bids and check vendor references", "negotiate price, delivery and quality terms in writing", "track supplier performance with a scorecard", "keep a backup vendor and right-size inventory"],
    remedyKeys: ["competitive bids", "get quotes", "check references", "negotiate terms", "written contract", "purchase order", "supplier scorecard", "backup vendor", "reorder point", "inventory tracking", "bulk discount", "audit supplier", "switch vendors", "evaluate performance"]
  },
  {
    id: "quality-management",
    name: "Quality Management",
    canonical: ["quality management", "quality control", "quality assurance", "total quality management", "continuous improvement", "six sigma", "itil", "cmmi", "kaizen", "quality culture", "defect rate", "root cause analysis", "inspection and testing", "customer quality expectations", "plan-do-check-act", "supplier quality", "benchmarking", "quality standards", "iso 9001"],
    colloquial: ["make it right the first time", "defects", "too many returns", "check every batch", "quality slipping", "keep getting better", "find what's causing the problem", "everyone is responsible for quality", "catch mistakes early", "customers complain about quality", "cut corners on quality", "standards for our product"],
    elements: ["define the quality standard or problem", "measure defects or customer impact", "find the root cause", "recommend a continuous-improvement action"],
    elementKeys: [
      ["quality", "standard", "defect", "specification", "expectations", "inspection", "returns", "complaints"],
      ["measure", "data", "defect rate", "metrics", "test", "sample", "audit", "customer feedback"],
      ["root cause", "why it happened", "process", "training", "equipment", "supplier", "analysis"],
      ["improve", "continuous improvement", "six sigma", "train", "fix the process", "inspect", "quality team", "follow up"]
    ],
    remedies: ["set measurable quality standards and inspect against them", "find and fix the root cause", "train employees and build a quality culture", "adopt a continuous-improvement framework"],
    remedyKeys: ["quality standards", "inspect", "test", "root cause", "fix the process", "train employees", "quality culture", "continuous improvement", "six sigma", "pdca", "quality audit", "supplier corrective action", "track defects", "customer feedback"]
  },
  {
    id: "risk-management",
    name: "Risk Management and Insurance",
    canonical: ["risk management", "risk assessment", "risk identification", "risk mitigation", "risk avoidance", "risk transfer", "risk retention", "risk acceptance", "insurance", "contingency plan", "business continuity", "disaster recovery", "likelihood and impact", "risk matrix", "enterprise risk management", "crisis management", "legal risk", "risk technology", "international risk", "hazards", "internal controls"],
    colloquial: ["what could go wrong", "how likely is it", "plan for the worst", "cover the loss", "have a backup plan", "not put all eggs in one basket", "too risky", "transfer the risk to insurance", "avoid the danger", "crisis plan", "if this happens we", "prepare for emergencies", "weigh the risks"],
    elements: ["identify the risks", "assess likelihood and impact", "choose a response: avoid, reduce, transfer or accept", "monitor and plan for contingencies"],
    elementKeys: [
      ["risk", "hazard", "threat", "what could go wrong", "exposure", "vulnerability", "identify the risks"],
      ["likelihood", "probability", "impact", "severity", "how likely", "cost if", "high risk", "low risk"],
      ["avoid", "reduce", "mitigate", "transfer", "insurance", "accept", "contingency", "backup"],
      ["monitor", "review", "plan", "continuity", "disaster recovery", "crisis plan", "update", "test the plan"]
    ],
    remedies: ["identify and rank risks by likelihood and impact", "reduce risk with controls, training and safeguards", "transfer remaining risk with insurance or contracts", "maintain a tested contingency and continuity plan"],
    remedyKeys: ["risk assessment", "risk matrix", "mitigate", "insurance", "buy coverage", "contingency plan", "backup plan", "continuity plan", "disaster recovery", "safeguards", "training", "diversify", "monitor", "review regularly"]
  },
  {
    id: "marketing-buying-behavior",
    name: "Marketing and Customer Buying Behavior",
    canonical: ["marketing", "marketing mix", "four ps", "product price place promotion", "buying behavior", "consumer behavior", "target market", "market segmentation", "marketing functions", "customer motives", "promotion", "advertising", "branding", "pricing strategy", "distribution", "market research", "employee actions and sales results", "global marketing", "positioning"],
    colloquial: ["why people buy", "who are we selling to", "get the word out", "what makes customers choose us", "price point", "ads that work", "customers like us because", "stand out from the competition", "reach the right people", "sales are down", "advertising budget", "word of mouth", "what the customer wants"],
    elements: ["identify the target market and buying motive", "apply the marketing mix", "link employee or company action to results", "recommend a marketing action"],
    elementKeys: [
      ["target market", "customers", "segment", "buying behavior", "motives", "needs", "wants", "demographics"],
      ["product", "price", "place", "promotion", "advertising", "distribution", "branding", "marketing mix"],
      ["employees", "service", "sales results", "reputation", "impact", "influence", "results", "loyalty"],
      ["recommend", "campaign", "research", "promotion", "discount", "social media", "reposition", "test"]
    ],
    remedies: ["research the target market and its buying motives", "adjust the marketing mix to fit customers", "train employees to support the desired customer experience", "measure campaign results and adjust"],
    remedyKeys: ["market research", "target market", "survey customers", "adjust the price", "promotion", "advertising campaign", "social media", "train employees", "customer experience", "measure results", "reposition", "loyalty program", "discount", "test the campaign"]
  },
  // ================= MANAGEMENT, INFORMATION, PROJECTS, CAREER =================
  {
    id: "professional-development-career",
    name: "Professional Development and Career Skills",
    canonical: ["professional development", "career planning", "career pathway", "job search", "resume", "cover letter", "job interview", "follow-up letter", "networking", "continuing education", "time management", "goal setting", "decision making", "problem solving", "creativity and innovation", "workers' rights", "work-life balance", "professional appearance", "employer expectations", "rules of conduct", "chain of command", "organizational goals", "internship"],
    colloquial: ["get ahead in your career", "learn new skills", "manage your time", "set goals", "dress the part", "do what the boss expects", "follow company rules", "know your rights at work", "get experience", "meet people in the industry", "prioritize tasks", "think outside the box", "make a decision", "balance work and life", "come up with new ideas"],
    elements: ["identify the goal or professional challenge", "apply a skill such as planning, decision-making or time management", "connect to employer or organizational expectations", "recommend a concrete step"],
    elementKeys: [
      ["goal", "career", "skills", "job", "interest", "advancement", "experience", "problem"],
      ["time management", "prioritize", "plan", "organize", "creative", "innovate", "problem solving", "decide"],
      ["employer", "expectations", "company policy", "rules", "chain of command", "organizational goals", "protocol", "rights"],
      ["learn", "training", "network", "mentor", "resume", "interview", "education", "action plan"]
    ],
    remedies: ["set specific goals and a timeline", "prioritize tasks and manage time deliberately", "seek training, mentors and networking", "follow company policy and the chain of command"],
    remedyKeys: ["set goals", "timeline", "prioritize", "to-do list", "schedule", "training", "mentor", "network", "continuing education", "internship", "resume", "follow policy", "chain of command", "ask for feedback"]
  },
  {
    id: "strategic-managerial-planning",
    name: "Management Functions and Strategic Planning",
    canonical: ["management", "managerial planning", "organizing", "staffing", "directing", "managerial control", "management functions", "strategic planning", "mission and vision", "swot analysis", "goal setting", "objectives", "policies and procedures", "organizational structure", "span of control", "control process", "performance standards", "decision-making", "factors affecting management", "delegation", "key performance indicators"],
    colloquial: ["the plan for the business", "where do we want to be in five years", "who is responsible for what", "keep track of results", "set targets", "check progress", "the manager's job", "make a plan and follow it", "assign tasks", "step back and look at the big picture", "set the direction", "measure how we're doing", "strengths and weaknesses of the company"],
    elements: ["state the goal or objective", "plan and organize resources and roles", "direct and staff people to execute", "control by measuring results and correcting"],
    elementKeys: [
      ["goal", "objective", "mission", "vision", "plan", "strategy", "swot", "target"],
      ["organize", "resources", "roles", "structure", "assign", "responsibilities", "budget", "schedule"],
      ["staff", "direct", "lead", "motivate", "delegate", "communicate", "train", "supervise"],
      ["control", "measure", "monitor", "kpi", "metrics", "compare to standard", "adjust", "corrective action"]
    ],
    remedies: ["set clear measurable goals and a written plan", "assign roles, resources and deadlines", "track results against standards with regular reviews", "take corrective action when results miss the target"],
    remedyKeys: ["set goals", "written plan", "smart goals", "assign roles", "deadlines", "resources", "kpi", "metrics", "monitor progress", "regular review", "corrective action", "swot analysis", "delegate", "adjust the plan"]
  },
  {
    id: "change-management",
    name: "Change Management and Innovation",
    canonical: ["change management", "change management lifecycle", "organizational change", "resistance to change", "innovation", "organizational learning", "stakeholder buy-in", "change agent", "implementation plan", "communication plan for change", "transition", "lead change", "adaptability", "status quo", "change readiness", "kotter", "pilot program"],
    colloquial: ["people don't like change", "we've always done it this way", "roll out a new way of working", "get everyone on board", "shake things up", "transition period", "new system rollout", "employees are nervous about the change", "try something new", "challenge the old way", "adjust to the new normal", "bring people along"],
    elements: ["state the reason for the change", "identify who is affected and likely resistance", "plan communication, training and rollout", "measure adoption and reinforce"],
    elementKeys: [
      ["reason", "why change", "need for change", "goal", "vision", "innovation", "new system", "new process"],
      ["affected", "resistance", "employees", "afraid", "stakeholders", "buy-in", "concerns", "uncertainty"],
      ["communicate", "train", "plan", "phase", "pilot", "rollout", "timeline", "support"],
      ["measure", "feedback", "adoption", "reinforce", "adjust", "celebrate", "follow up", "review"]
    ],
    remedies: ["explain the reason and vision for change early", "involve affected employees and address concerns", "pilot, train and roll out in phases", "gather feedback and reinforce adoption"],
    remedyKeys: ["communicate the vision", "explain why", "involve employees", "address concerns", "pilot program", "train", "phase the rollout", "support", "get feedback", "reinforce", "celebrate wins", "change champion", "timeline", "adjust the plan"]
  },
  {
    id: "knowledge-management",
    name: "Knowledge Management",
    canonical: ["knowledge management", "knowledge capture", "knowledge transfer", "tacit knowledge", "explicit knowledge", "institutional knowledge", "knowledge base", "lessons learned", "communities of practice", "documentation", "mentoring and succession", "knowledge sharing", "intellectual capital", "intranet", "wiki", "onboarding knowledge", "knowledge retention", "knowledge management ethics", "exit knowledge transfer"],
    colloquial: ["what people know in their heads", "when the expert leaves", "write down how we do it", "share what we learn", "don't reinvent the wheel", "one person knows everything", "central place for information", "training the next person", "lessons we learned", "pass on know-how", "find the answer fast", "keep the company's know-how"],
    elements: ["identify the knowledge at risk or needed", "choose capture and sharing methods", "address legal and ethical limits", "recommend a system and culture"],
    elementKeys: [
      ["knowledge", "expertise", "know-how", "experience", "skills", "retire", "leaves", "information"],
      ["capture", "document", "share", "database", "wiki", "mentor", "train", "lessons learned"],
      ["confidential", "intellectual property", "privacy", "legal", "ethical", "ownership", "access", "security"],
      ["system", "culture", "encourage", "technology", "update", "incentive", "review", "accessible"]
    ],
    remedies: ["document key processes and lessons learned", "set up a searchable knowledge base", "pair experts with successors through mentoring", "protect confidential knowledge with access controls"],
    remedyKeys: ["document processes", "knowledge base", "wiki", "intranet", "mentoring", "job shadowing", "lessons learned", "cross-train", "training sessions", "exit interview", "access controls", "update regularly", "encourage sharing", "after action review"]
  },
  {
    id: "information-data-analysis",
    name: "Information, Data Analysis and Technology",
    canonical: ["information management", "data analysis", "data mining", "database", "information systems", "business intelligence", "statistics", "environmental scan", "business records", "customer records", "source evaluation", "evaluating information quality", "business trends", "research findings", "actionable recommendations", "technology in business", "spreadsheet", "software", "groupware", "operating system", "internet", "data change management", "legal issues in information management"],
    colloquial: ["look at the numbers", "what does the data say", "where did this information come from", "is that source reliable", "track the trends", "customer database", "use the spreadsheet", "dig through the data", "turn data into a decision", "keep good records", "what's happening in the market", "update the files", "technology helps us", "back it up with facts"],
    elements: ["state the information need", "gather and evaluate the data or source", "analyze and draw conclusions", "turn findings into a recommendation"],
    elementKeys: [
      ["information need", "need to know", "question", "data", "research", "records", "trends", "scan"],
      ["source", "reliable", "valid", "credible", "accurate", "database", "survey", "quality"],
      ["analyze", "pattern", "trend", "statistics", "conclusion", "findings", "interpret", "shows that"],
      ["recommend", "action", "decision", "so we should", "apply", "store", "report", "dashboard"]
    ],
    remedies: ["verify the source and quality of information", "analyze data with the right tools and state limits", "translate findings into specific recommendations", "store and back up records securely"],
    remedyKeys: ["verify the source", "check the data", "run the numbers", "analyze", "spreadsheet", "database", "dashboard", "survey", "market research", "environmental scan", "make a recommendation", "back up", "store securely", "update records"]
  },
  {
    id: "project-management",
    name: "Project Management",
    canonical: ["project management", "project plan", "project charter", "scope", "work breakdown structure", "wbs", "project schedule", "gantt chart", "critical path", "milestones", "project team", "resources and budget", "risk register", "stakeholder communication", "change control", "project closeout", "lessons learned", "project evaluation", "execute and control", "project management software", "deliverables", "scope creep"],
    colloquial: ["break the job into steps", "who does what by when", "stay on schedule", "stay on budget", "the deadline is slipping", "keep the team on track", "check in on progress", "wrap up the project", "scope keeps growing", "what's the timeline", "project is behind", "hit the milestones", "launch date"],
    elements: ["define scope, goals and deliverables", "plan tasks, schedule, resources and budget", "execute, monitor and communicate progress", "close out and evaluate results"],
    elementKeys: [
      ["scope", "goal", "deliverable", "objective", "charter", "requirements", "success criteria", "stakeholders"],
      ["schedule", "timeline", "tasks", "wbs", "milestone", "budget", "resources", "gantt"],
      ["monitor", "track", "progress", "status", "communicate", "risk", "corrective action", "control"],
      ["close", "evaluate", "review", "lessons learned", "results", "handoff", "final report", "success"]
    ],
    remedies: ["write a clear scope and break work into tasks and milestones", "assign owners, resources and deadlines", "track progress and fix slippage quickly", "evaluate results and document lessons learned"],
    remedyKeys: ["define scope", "work breakdown", "milestones", "assign owners", "deadlines", "gantt chart", "project software", "status meetings", "track progress", "corrective action", "risk register", "change control", "lessons learned", "final review"]
  },
  {
    id: "entrepreneurship",
    name: "Entrepreneurship and Small Business",
    canonical: ["entrepreneurship", "entrepreneur", "small business", "startup", "business plan", "business opportunity", "risk taking", "owner responsibilities", "bootstrapping", "venture capital", "franchising", "entrepreneurial ethics", "business license", "market opportunity", "innovation", "self-employment", "scalability", "international opportunities for small business"],
    colloquial: ["start your own business", "be your own boss", "turn the idea into a company", "small shop", "wear many hats", "need funding to launch", "family business", "go out on your own", "side hustle", "take a chance on a new idea", "find a gap in the market", "owner does everything", "expand overseas"],
    elements: ["describe the opportunity or venture", "identify owner roles, skills and resources", "weigh risk, funding and legal requirements", "recommend a launch or growth step"],
    elementKeys: [
      ["opportunity", "idea", "need in the market", "venture", "startup", "small business", "niche"],
      ["owner", "entrepreneur", "skills", "role", "responsibilities", "wear many hats", "team"],
      ["risk", "funding", "capital", "license", "legal", "ethics", "cash flow", "competition"],
      ["business plan", "launch", "pilot", "grow", "expand", "loan", "investors", "mentor"]
    ],
    remedies: ["write a business plan with market and finance sections", "secure funding and required licenses", "protect the business with the right legal structure and insurance", "start small, test the market and grow"],
    remedyKeys: ["business plan", "market research", "funding", "loan", "investors", "business license", "legal structure", "insurance", "pilot", "start small", "mentor", "grow gradually", "budget", "protect the idea"]
  },
  {
    id: "security-and-asset-protection",
    name: "Workplace Security and Asset Protection",
    canonical: ["security procedures", "physical security", "access control", "company property", "asset protection", "intangible assets", "equipment use policy", "digital asset protection", "cybersecurity policy", "theft prevention", "emergency procedures", "incident response", "badge access", "visitor policy", "password policy", "data security", "inventory shrinkage", "protecting company information", "customer data protection"],
    colloquial: ["lock it up", "who has the keys", "someone took company equipment", "weak passwords", "left the screen open", "tailgating through the door", "visitors wandering around", "use of company laptop", "sign in and out", "lost badge", "protect what the company owns", "emergency exit plan", "report a suspicious person", "stolen merchandise"],
    elements: ["identify the asset or information to protect", "identify the threat or lapse", "cite the security policy or procedure", "recommend and enforce controls"],
    elementKeys: [
      ["asset", "equipment", "property", "information", "inventory", "data", "intangible", "website"],
      ["threat", "theft", "breach", "unauthorized", "lost", "hack", "careless", "left unlocked"],
      ["policy", "procedure", "rule", "protocol", "compliance", "regulation", "follow", "required"],
      ["lock", "password", "badge", "camera", "training", "report", "backup", "encrypt"]
    ],
    remedies: ["restrict physical and digital access to those who need it", "follow and enforce written security procedures", "train employees to spot and report threats", "audit assets, back up data and review incidents"],
    remedyKeys: ["restrict access", "badge", "locks", "passwords", "two-factor", "security camera", "security policy", "train employees", "report suspicious", "audit", "backup", "encrypt", "inventory check", "sign in sheet"]
  },
];

/** Every cluster, keyed by id. */
export const CLUSTERS: Record<string, DoctrineCluster> = LIST.reduce<Record<string, DoctrineCluster>>((acc, cluster) => {
  acc[cluster.id] = cluster;
  return acc;
}, {});

/** every code in BLTDM_PIS -> 1-3 cluster ids (most relevant first) */
export const PI_CONCEPTS: Record<string, string[]> = {
  "BL:163": ["compliance-spirit-of-law", "administrative-law-regulation", "ethics-codes-of-conduct"], // Comply with the spirit and intent of laws and regulations
  "BL:067": ["legal-system-sources-of-law", "administrative-law-regulation"], // Discuss the nature of law and sources of law in the United S
  "BL:068": ["legal-system-sources-of-law", "dispute-resolution"], // Describe the United States' judicial system
  "BL:051": ["intellectual-property", "confidentiality-trade-secrets"], // Describe methods used to protect intellectual property
  "BL:001": ["legal-risks-liability", "compliance-spirit-of-law", "contract-formation"], // Describe legal issues affecting businesses
  "BL:069": ["negligence", "intentional-torts-defamation", "product-liability"], // Identify the basic torts relating to business enterprises
  "BL:002": ["contract-formation", "statute-of-frauds", "contract-remedies-damages"], // Describe the nature of legally binding contracts
  "BL:070": ["dispute-resolution", "legal-system-sources-of-law"], // Describe the nature of legal procedure
  "BL:071": ["bankruptcy-debtor-creditor", "contract-remedies-damages"], // Discuss the nature of debtor-creditor relationships
  "BL:072": ["agency-authority", "employment-law-discrimination", "at-will-employment"], // Explain the nature of agency relationships
  "BL:073": ["environmental-regulation", "administrative-law-regulation"], // Discuss the nature of environmental law
  "BL:074": ["administrative-law-regulation", "compliance-spirit-of-law"], // Discuss the role of administrative law
  "BL:003": ["business-ownership-forms", "legal-risks-liability"], // Explain types of business ownership
  "BL:145": ["international-trade-law", "global-business-culture"], // Explain the nature of import/export law
  "BL:126": ["international-trade-law", "administrative-law-regulation"], // Describe the nature of customs regulations
  "CO:054": ["written-communication"], // Identify sources that provide relevant, valid written materi
  "CO:055": ["written-communication"], // Extract relevant information from written materials
  "CO:056": ["written-communication"], // Apply written directions to achieve tasks
  "CO:057": ["information-data-analysis", "compliance-spirit-of-law", "professional-development-career"], // Analyze company resources to ascertain policies and procedur
  "CO:082": ["communication-verbal-listening"], // Explain communication techniques that support and encourage 
  "CO:119": ["communication-verbal-listening"], // Follow oral directions
  "CO:017": ["communication-verbal-listening"], // Demonstrate active listening skills
  "CO:147": ["communication-verbal-listening"], // Explain the nature of effective verbal communications
  "CO:058": ["communication-verbal-listening"], // Ask relevant questions
  "CO:059": ["communication-verbal-listening"], // Interpret others' nonverbal cues
  "CO:060": ["written-communication"], // Provide legitimate responses to inquiries
  "CO:083": ["communication-verbal-listening"], // Give verbal directions
  "CO:084": ["communication-verbal-listening"], // Employ communication styles appropriate to target audience
  "CO:061": ["communication-verbal-listening", "conflict-negotiation"], // Defend ideas objectively
  "CO:114": ["communication-verbal-listening"], // Handle phone calls in a businesslike manner
  "CO:053": ["presentations-meetings-groups"], // Participate in group discussions
  "CO:201": ["presentations-meetings-groups"], // Facilitate (lead) group discussions
  "CO:025": ["presentations-meetings-groups"], // Make oral presentations
  "CO:085": ["presentations-meetings-groups"], // Utilize note-taking strategies
  "CO:086": ["written-communication"], // Organize information
  "CO:087": ["presentations-meetings-groups"], // Select and use appropriate graphic aids
  "CO:016": ["written-communication"], // Explain the nature of effective written communications
  "CO:088": ["written-communication"], // Select and utilize appropriate formats for professional writ
  "CO:089": ["written-communication"], // Edit and revise written work consistent with professional st
  "CO:090": ["digital-communications-risk", "written-communication"], // Write professional emails
  "CO:133": ["written-communication"], // Write business letters
  "CO:039": ["written-communication"], // Write informational messages
  "CO:040": ["written-communication"], // Write inquiries
  "CO:031": ["written-communication"], // Write persuasive messages
  "CO:091": ["written-communication"], // Write executive summaries
  "CO:094": ["written-communication"], // Prepare simple written reports
  "CO:202": ["digital-communications-risk", "privacy-data-protection", "confidentiality-trade-secrets"], // Explain how digital communications (e.g., email, text messag
  "CO:203": ["written-communication"], // Adapt written correspondence to targeted audiences
  "CO:204": ["presentations-meetings-groups"], // Use data visualization techniques (e.g., infographics, heat-
  "CO:205": ["digital-communications-risk", "brand-promise-image"], // Describe the impact of a person's social media brand on the 
  "CO:206": ["digital-communications-risk", "professional-development-career"], // Distinguish between using social media for business and pers
  "CO:014": ["presentations-meetings-groups"], // Explain the nature of staff communication
  "CO:092": ["presentations-meetings-groups"], // Choose and use appropriate channel for workplace communicati
  "CO:063": ["presentations-meetings-groups"], // Participate in a staff meeting
  "CO:067": ["presentations-meetings-groups"], // Participate in problem-solving groups
  "CR:003": ["customer-relations-service"], // Explain the nature of positive customer relations
  "CR:004": ["customer-relations-service"], // Demonstrate a customer service mindset
  "CR:029": ["customer-relations-service"], // Develop rapport with customers
  "CR:005": ["customer-relations-service"], // Reinforce service orientation through communication
  "CR:006": ["customer-relations-service"], // Respond to customer inquiries
  "CR:019": ["global-business-culture", "customer-relations-service", "communication-verbal-listening"], // Adapt communication to the cultural and social differences a
  "CR:007": ["complaints-difficult-customers", "consumer-protection-ftc", "customer-relations-service"], // Interpret business policies to customers/clients
  "CR:030": ["customer-relations-service"], // Build and maintain relationships with customers
  "CR:009": ["complaints-difficult-customers", "emotional-intelligence"], // Handle difficult customers
  "CR:010": ["complaints-difficult-customers", "customer-relations-service"], // Handle customer/client complaints
  "CR:001": ["brand-promise-image", "marketing-buying-behavior"], // Identify company's brand promise
  "CR:002": ["brand-promise-image", "customer-relations-service"], // Determine ways of reinforcing the company's image through em
  "CR:016": ["customer-relations-service"], // Discuss the nature of customer relationship management
  "CR:017": ["customer-relations-service", "data-information-ethics", "ethics-codes-of-conduct"], // Explain the role of ethics in customer relationship manageme
  "CR:018": ["customer-relations-service", "privacy-data-protection", "information-data-analysis"], // Describe the use of technology in customer relationship mana
  "EC:002": ["economics-supply-demand", "economics-macro-indicators"], // Distinguish between economic goods and services
  "EC:003": ["economics-supply-demand", "economics-macro-indicators"], // Explain the concept of economic resources
  "EC:001": ["economics-supply-demand", "economics-macro-indicators"], // Describe the concepts of economics and economic activities
  "EC:004": ["business-environment-profit-risk"], // Determine economic utilities created by business activities
  "EC:005": ["economics-supply-demand", "economics-macro-indicators"], // Explain the principles of supply and demand
  "EC:006": ["economics-supply-demand", "marketing-buying-behavior"], // Describe the functions of prices in markets
  "EC:070": ["corporate-social-responsibility", "business-environment-profit-risk"], // Explain the role of business in society
  "EC:071": ["business-environment-profit-risk"], // Describe types of business activities
  "EC:138": ["business-environment-profit-risk"], // Describe types of business models
  "EC:103": ["business-environment-profit-risk", "strategic-managerial-planning"], // Explain the organizational design of businesses
  "EC:104": ["business-environment-profit-risk"], // Discuss the global environment in which businesses operate
  "EC:105": ["business-environment-profit-risk"], // Describe factors that affect the business environment
  "EC:106": ["ethics-codes-of-conduct", "corporate-social-responsibility", "ethical-dilemma-decision-making"], // Explain the nature of business ethics
  "EC:107": ["business-environment-profit-risk", "change-management"], // Explain how organizations adapt to today's markets
  "EC:007": ["economics-supply-demand", "economics-macro-indicators"], // Explain the types of economic systems
  "EC:065": ["entrepreneurship", "economics-macro-indicators"], // Identify the impact of small business/entrepreneurship on ma
  "EC:009": ["economics-macro-indicators", "business-environment-profit-risk"], // Explain the concept of private enterprise
  "EC:010": ["business-environment-profit-risk", "business-finance-budgeting", "economics-supply-demand"], // Identify factors affecting a business's profit
  "EC:011": ["risk-management", "business-environment-profit-risk"], // Determine factors affecting business risk
  "EC:012": ["economics-supply-demand", "antitrust-competition"], // Explain the concept of competition
  "EC:008": ["economics-macro-indicators", "administrative-law-regulation", "antitrust-competition"], // Determine the relationship between government and business
  "EC:072": ["economics-macro-indicators", "business-finance-budgeting"], // Describe the nature of taxes
  "EC:013": ["economics-supply-demand", "economics-macro-indicators"], // Explain the concept of productivity
  "EC:014": ["economics-supply-demand", "economics-macro-indicators"], // Analyze impact of specialization/division of labor on produc
  "EC:015": ["economics-macro-indicators", "employment-law-discrimination"], // Explain the concept of organized labor and business
  "EC:023": ["economics-supply-demand", "economics-macro-indicators"], // Explain the impact of the law of diminishing returns
  "EC:081": ["economics-supply-demand", "economics-macro-indicators"], // Discuss the measure of consumer spending as an economic indi
  "EC:083": ["economics-supply-demand", "economics-macro-indicators"], // Describe the economic impact of inflation on business
  "EC:017": ["economics-macro-indicators"], // Explain the concept of Gross Domestic Product (GDP)
  "EC:082": ["economics-macro-indicators"], // Discuss the impact of a nation's unemployment rates
  "EC:084": ["economics-supply-demand", "economics-macro-indicators"], // Explain the economic impact of interest-rate fluctuations
  "EC:018": ["business-environment-profit-risk"], // Determine the impact of business cycles on business activiti
  "EC:016": ["international-trade-law", "global-business-culture"], // Explain the nature of global trade
  "EC:109": ["global-business-culture", "international-trade-law"], // Discuss the impact of globalization on business
  "EC:100": ["economics-macro-indicators", "global-business-culture"], // Describe the determinants of exchange rates and their effect
  "EC:110": ["global-business-culture", "emotional-intelligence"], // Explain cultural considerations that impact global business 
  "EC:045": ["global-business-culture", "emotional-intelligence"], // Discuss the impact of cultural and social environments on gl
  "EC:111": ["business-environment-profit-risk"], // Describe the impact of electronic communication tools (e.g.,
  "EC:112": ["international-trade-law", "global-business-culture"], // Explain the impact of major trade alliances on business acti
  "EC:113": ["global-business-culture", "international-trade-law"], // Describe the impact of the political environment on world tr
  "EC:114": ["global-business-culture"], // Explain the impact of geography on world trade
  "EC:115": ["global-business-culture"], // Describe the impact of a country's history on world trade
  "EC:116": ["global-business-culture"], // Explain the impact of a country's economic development on wo
  "EC:140": ["international-trade-law", "conflict-of-interest", "global-business-culture"], // Discuss the impact of bribery and foreign monetary payments 
  "EC:141": ["global-business-culture", "international-trade-law"], // Identify requirements for international business travel (e.g
  "EI:001": ["emotional-intelligence"], // Describe the nature of emotional intelligence
  "EI:016": ["emotional-intelligence"], // Explain the concept of self-esteem
  "EI:017": ["emotional-intelligence", "employment-law-discrimination"], // Recognize and overcome personal biases and stereotypes
  "EI:002": ["emotional-intelligence"], // Assess personal strengths and weaknesses
  "EI:126": ["emotional-intelligence"], // Assess personal behavior and values
  "EI:018": ["emotional-intelligence"], // Identify desirable personality traits important to business
  "EI:023": ["emotional-intelligence"], // Exhibit self-confidence
  "EI:020": ["emotional-intelligence"], // Demonstrate interest and enthusiasm
  "EI:024": ["emotional-intelligence"], // Explain the importance of demonstrating initiative
  "EI:022": ["integrity-ethical-leadership", "ethics-codes-of-conduct"], // Demonstrate honesty and integrity
  "EI:021": ["emotional-intelligence"], // Demonstrate responsible behavior
  "EI:127": ["integrity-ethical-leadership", "employment-law-discrimination"], // Demonstrate fairness
  "EI:091": ["risk-management", "ethical-dilemma-decision-making", "emotional-intelligence"], // Assess risks of personal decisions
  "EI:004": ["ethics-codes-of-conduct", "integrity-ethical-leadership"], // Demonstrate ethical work habits
  "EI:075": ["integrity-ethical-leadership", "legal-risks-liability"], // Take responsibility for decisions and actions
  "EI:128": ["integrity-ethical-leadership", "customer-relations-service", "confidentiality-trade-secrets"], // Build trust in relationships
  "EI:123": ["ethics-codes-of-conduct", "ethical-dilemma-decision-making"], // Describe the nature of ethics
  "EI:124": ["ethical-dilemma-decision-making", "conflict-of-interest", "ethics-codes-of-conduct"], // Explain reasons for ethical dilemmas
  "EI:125": ["ethical-dilemma-decision-making", "whistleblowing", "ethics-codes-of-conduct"], // Recognize and respond to ethical dilemmas
  "EI:077": ["team-leadership-motivation"], // Manage commitments in a timely manner
  "EI:092": ["emotional-intelligence"], // Develop tolerance for ambiguity
  "EI:019": ["emotional-intelligence"], // Exhibit a positive attitude
  "EI:025": ["emotional-intelligence"], // Demonstrate self-control
  "EI:003": ["emotional-intelligence"], // Explain the use of feedback for personal growth
  "EI:026": ["emotional-intelligence"], // Adjust to change
  "EI:029": ["privacy-data-protection", "confidentiality-trade-secrets"], // Respect the privacy of others
  "EI:030": ["emotional-intelligence"], // Show empathy for others
  "EI:103": ["confidentiality-trade-secrets", "privacy-data-protection"], // Maintain the confidentiality of others
  "EI:033": ["global-business-culture", "emotional-intelligence", "employment-law-discrimination"], // Exhibit cultural sensitivity
  "EI:104": ["emotional-intelligence"], // Leverage personality types in business situations
  "EI:007": ["emotional-intelligence"], // Explain the nature of effective communications
  "EI:038": ["data-information-ethics", "honest-marketing-advertising", "confidentiality-trade-secrets"], // Explain ethical considerations in providing information
  "EI:129": ["integrity-ethical-leadership", "communication-verbal-listening"], // Foster open, honest communication
  "EI:130": ["team-leadership-motivation"], // Collaborate with others
  "EI:106": ["emotional-intelligence"], // Solicit feedback
  "EI:107": ["digital-communications-risk", "information-data-analysis"], // Use social media to solicit new ideas and solutions
  "EI:108": ["conflict-negotiation"], // "Sell" ideas to others
  "EI:012": ["conflict-negotiation"], // Persuade others
  "EI:062": ["conflict-negotiation"], // Demonstrate negotiation skills
  "EI:008": ["conflict-negotiation"], // Use appropriate assertiveness
  "EI:015": ["conflict-negotiation"], // Use conflict-resolution skills
  "EI:109": ["organizational-culture-politics", "conflict-negotiation"], // Explain the nature of office politics
  "EI:095": ["organizational-culture-politics", "conflict-negotiation"], // Overcome problems and difficulties associated with office po
  "EI:028": ["emotional-intelligence"], // Explain the nature of stress management
  "EI:045": ["team-leadership-motivation"], // Participate as a team member
  "EI:011": ["conflict-negotiation"], // Use consensus-building skills
  "EI:059": ["team-leadership-motivation"], // Motivate team members
  "EI:009": ["team-leadership-motivation"], // Explain the concept of leadership
  "EI:131": ["integrity-ethical-leadership", "ethics-codes-of-conduct", "team-leadership-motivation"], // Explain the nature of ethical leadership
  "EI:132": ["integrity-ethical-leadership", "ethics-codes-of-conduct"], // Model ethical behavior
  "EI:063": ["team-leadership-motivation"], // Determine personal vision
  "EI:133": ["team-leadership-motivation"], // Inspire others
  "EI:006": ["emotional-intelligence"], // Demonstrate adaptability
  "EI:027": ["emotional-intelligence"], // Develop an achievement orientation
  "EI:134": ["emotional-intelligence"], // Challenge the status quo
  "EI:005": ["team-leadership-motivation"], // Lead change
  "EI:060": ["team-leadership-motivation"], // Enlist others in working toward a shared vision
  "EI:041": ["team-leadership-motivation"], // Coach others
  "EI:135": ["integrity-ethical-leadership", "team-leadership-motivation", "agency-authority"], // Use power appropriately
  "EI:014": ["team-leadership-motivation"], // Recognize/Reward others for their efforts and contributions
  "EI:036": ["integrity-ethical-leadership", "employment-law-discrimination", "team-leadership-motivation"], // Treat others with dignity and respect
  "EI:037": ["team-leadership-motivation"], // Foster positive working relationships
  "EI:136": ["conflict-negotiation"], // Consider conflicting viewpoints
  "EI:137": ["corporate-social-responsibility", "ethical-dilemma-decision-making"], // Assess long-term value and impact of actions on others
  "EI:061": ["team-leadership-motivation"], // Maintain collaborative partnerships with colleagues
  "EI:034": ["organizational-culture-politics", "conflict-of-interest"], // Explain the impact of political relationships within an orga
  "EI:064": ["organizational-culture-politics", "ethics-codes-of-conduct"], // Explain the nature of organizational culture
  "EI:112": ["organizational-culture-politics", "ethics-codes-of-conduct"], // Interpret and adapt to a business's culture
  "EN:039": ["entrepreneurship"], // Describe the nature of entrepreneurship
  "EN:040": ["entrepreneurship"], // Explain the role requirements of entrepreneurs and owners
  "EN:044": ["ethics-codes-of-conduct", "entrepreneurship", "honest-marketing-advertising"], // Describe the use of business ethics in entrepreneurship
  "EN:041": ["entrepreneurship", "international-trade-law", "global-business-culture"], // Describe small-business opportunities in international trade
  "FI:058": ["personal-finance-credit"], // Explain forms of financial exchange (cash, credit, debit, el
  "FI:059": ["personal-finance-credit"], // Identify types of currency (paper money, coins, banknotes, g
  "FI:060": ["personal-finance-credit"], // Describe functions of money (medium of exchange, unit of mea
  "FI:061": ["personal-finance-credit"], // Describe sources of income and compensation
  "FI:062": ["personal-finance-credit"], // Explain the time value of money
  "FI:002": ["personal-finance-credit"], // Explain the purposes and importance of credit
  "FI:063": ["consumer-protection-ftc", "personal-finance-credit"], // Explain legal responsibilities associated with consumer fina
  "FI:270": ["personal-finance-credit"], // Explain the need to save and invest
  "FI:065": ["personal-finance-credit"], // Set financial goals
  "FI:066": ["personal-finance-credit"], // Develop personal budget
  "FI:562": ["personal-finance-credit"], // Determine personal net worth
  "FI:067": ["personal-finance-credit"], // Explain the nature of tax liabilities
  "FI:068": ["personal-finance-credit"], // Interpret a pay stub
  "FI:560": ["personal-finance-credit"], // Write checks
  "FI:069": ["personal-finance-credit"], // Maintain financial records
  "FI:070": ["personal-finance-credit"], // Balance a bank account
  "FI:567": ["corporate-social-responsibility", "personal-finance-credit"], // Explain the nature of charitable giving
  "FI:830": ["personal-finance-credit"], // Manage online accounts
  "FI:782": ["personal-finance-credit"], // Calculate the cost of credit
  "FI:071": ["personal-finance-credit"], // Demonstrate the wise use of credit
  "FI:072": ["personal-finance-credit"], // Validate credit history
  "FI:783": ["personal-finance-credit"], // Make responsible financial decisions
  "FI:073": ["personal-finance-credit", "privacy-data-protection"], // Protect against identity theft
  "FI:565": ["personal-finance-credit"], // Pay bills
  "FI:625": ["personal-finance-credit"], // Apply for a consumer loan
  "FI:568": ["personal-finance-credit"], // Control debt
  "FI:074": ["personal-finance-credit"], // Prepare personal income tax forms
  "FI:831": ["personal-finance-credit"], // Discuss options for financing a college education
  "FI:569": ["personal-finance-credit"], // Discuss the nature of retirement planning
  "FI:572": ["personal-finance-credit"], // Explain the nature of estate planning
  "FI:075": ["personal-finance-credit"], // Describe types of financial-services providers
  "FI:076": ["personal-finance-credit"], // Discuss considerations in selecting a financial-services pro
  "FI:077": ["personal-finance-credit"], // Explain types of investments
  "FI:081": ["risk-management", "personal-finance-credit"], // Describe the concept of insurance
  "FI:571": ["risk-management", "personal-finance-credit"], // Determine insurance needs
  "FI:579": ["accounting-financial-statements", "information-data-analysis"], // Describe the need for financial information
  "FI:085": ["personal-finance-credit"], // Explain the concept of accounting
  "FI:351": ["ethics-codes-of-conduct", "accounting-financial-statements", "securities-regulation"], // Discuss the role of ethics in accounting
  "FI:352": ["accounting-financial-statements", "information-data-analysis"], // Explain the use of technology in accounting
  "FI:353": ["accounting-financial-statements", "securities-regulation", "legal-risks-liability"], // Explain legal considerations for accounting
  "FI:091": ["accounting-financial-statements", "business-finance-budgeting"], // Describe the nature of cash flow statements
  "FI:093": ["personal-finance-credit"], // Explain the nature of balance sheets
  "FI:094": ["personal-finance-credit"], // Describe the nature of income statements
  "FI:354": ["business-finance-budgeting", "accounting-financial-statements"], // Explain the role of finance in business
  "FI:355": ["ethics-codes-of-conduct", "securities-regulation", "business-finance-budgeting"], // Discuss the role of ethics in finance
  "FI:356": ["securities-regulation", "business-finance-budgeting", "legal-risks-liability"], // Explain legal considerations for finance
  "FI:106": ["business-finance-budgeting", "accounting-financial-statements"], // Describe the nature of budgets
  "HR:410": ["human-resources-management", "employment-law-discrimination", "at-will-employment"], // Discuss the nature of human resources management
  "HR:411": ["ethics-codes-of-conduct", "employment-law-discrimination", "human-resources-management"], // Explain the role of ethics in human resources management
  "HR:412": ["human-resources-management", "privacy-data-protection", "information-data-analysis"], // Describe the use of technology in human resources management
  "HR:360": ["human-resources-management", "knowledge-management"], // Orient new employees
  "MK:001": ["marketing-buying-behavior"], // Explain marketing and its importance in a global economy
  "MK:002": ["marketing-buying-behavior"], // Describe marketing functions and related activities
  "MK:014": ["marketing-buying-behavior", "economics-supply-demand"], // Explain factors that influence customer/client/business buyi
  "MK:015": ["marketing-buying-behavior", "brand-promise-image", "customer-relations-service"], // Discuss actions employees can take to achieve the company's 
  "MK:019": ["marketing-buying-behavior", "honest-marketing-advertising", "customer-relations-service"], // Describe connections between company actions and results (e.
  "NF:077": ["information-data-analysis"], // Assess information needs
  "NF:078": ["information-data-analysis"], // Obtain needed information efficiently
  "NF:079": ["information-data-analysis"], // Evaluate quality and source of information
  "NF:278": ["information-data-analysis"], // Draw conclusions based on information analysis
  "NF:080": ["information-data-analysis"], // Apply information to accomplish a task
  "NF:081": ["information-data-analysis", "privacy-data-protection"], // Store information for future use
  "NF:110": ["information-data-analysis"], // Discuss the nature of information management
  "NF:111": ["data-information-ethics", "privacy-data-protection", "confidentiality-trade-secrets"], // Explain the role of ethics in information management
  "NF:076": ["privacy-data-protection", "intellectual-property", "information-data-analysis"], // Explain legal issues associated with information management
  "NF:003": ["information-data-analysis"], // Identify ways that technology impacts business
  "NF:083": ["information-data-analysis"], // Explain the role of information systems
  "NF:084": ["information-data-analysis"], // Discuss principles of computer systems
  "NF:085": ["information-data-analysis"], // Use basic operating systems
  "NF:086": ["information-data-analysis"], // Describe the scope of the internet
  "NF:004": ["information-data-analysis"], // Demonstrate basic email functions
  "NF:005": ["information-data-analysis"], // Demonstrate personal information management/productivity app
  "NF:006": ["information-data-analysis"], // Demonstrate basic web-search skills
  "NF:007": ["information-data-analysis"], // Demonstrate basic word processing skills
  "NF:008": ["information-data-analysis"], // Demonstrate basic presentation applications
  "NF:009": ["information-data-analysis"], // Demonstrate basic database applications
  "NF:010": ["information-data-analysis"], // Demonstrate basic spreadsheet applications
  "NF:088": ["information-data-analysis"], // Use an integrated business software application package
  "NF:011": ["information-data-analysis"], // Demonstrate collaborative/groupware applications
  "NF:042": ["information-data-analysis"], // Create and post basic web page
  "NF:215": ["information-data-analysis"], // Collaborate on and aggregate complex internal documents to c
  "NF:001": ["information-data-analysis", "privacy-data-protection"], // Describe the nature of business records
  "NF:002": ["information-data-analysis", "privacy-data-protection"], // Maintain customer records
  "NF:013": ["information-data-analysis"], // Describe current business trends
  "NF:014": ["information-data-analysis", "privacy-data-protection"], // Monitor internal records for business information
  "NF:015": ["information-data-analysis"], // Conduct an environmental scan to obtain business information
  "NF:093": ["information-data-analysis"], // Interpret statistical findings
  "NF:216": ["information-data-analysis"], // Translate research findings into actionable business recomme
  "NF:139": ["information-data-analysis"], // Explain the principles of data analysis
  "NF:140": ["information-data-analysis"], // Explain the nature of tools that can be used to access infor
  "NF:141": ["information-data-analysis"], // Access information in the database system
  "NF:148": ["information-data-analysis"], // Discuss the nature of data mining
  "NF:149": ["information-data-analysis"], // Describe data mining tools and techniques
  "NF:150": ["data-information-ethics", "privacy-data-protection", "information-data-analysis"], // Discuss the importance of ethics in data mining
  "NF:151": ["information-data-analysis"], // Demonstrate basic data mining techniques
  "NF:152": ["information-data-analysis"], // Interpret data mining findings
  "OP:189": ["operations-process-supply-chain"], // Explain the nature of operations
  "OP:190": ["ethics-codes-of-conduct", "operations-process-supply-chain"], // Discuss the role of ethics in operations
  "OP:191": ["operations-process-supply-chain", "information-data-analysis"], // Describe the use of technology in operations
  "OP:004": ["workplace-safety-osha", "administrative-law-regulation"], // Describe health and safety regulations in business
  "OP:005": ["workplace-safety-osha", "whistleblowing"], // Report noncompliance with business health and safety regulat
  "OP:006": ["workplace-safety-osha"], // Follow instructions for use of equipment, tools, and machine
  "OP:007": ["workplace-safety-osha"], // Follow safety precautions
  "OP:008": ["workplace-safety-osha", "negligence"], // Maintain a safe work environment
  "OP:009": ["workplace-safety-osha", "risk-management"], // Explain procedures for handling accidents
  "OP:010": ["workplace-safety-osha", "risk-management"], // Handle and report emergency situations
  "OP:013": ["security-and-asset-protection"], // Explain routine security precautions
  "OP:152": ["security-and-asset-protection", "compliance-spirit-of-law"], // Follow established security procedures/policies
  "OP:153": ["security-and-asset-protection", "confidentiality-trade-secrets", "intellectual-property"], // Protect company information and intangibles
  "OP:441": ["privacy-data-protection", "confidentiality-trade-secrets", "security-and-asset-protection"], // Explain information privacy, security, and confidentiality c
  "OP:064": ["privacy-data-protection", "security-and-asset-protection"], // Maintain data security
  "OP:158": ["project-management"], // Explain the nature of project management
  "OP:675": ["ethics-codes-of-conduct", "project-management"], // Describe the role of ethics in project management
  "OP:519": ["project-management"], // Plan project
  "OP:520": ["project-management"], // Monitor projects and take corrective actions
  "OP:521": ["project-management"], // Evaluate project success
  "OP:003": ["project-management"], // Identify resources needed for project
  "OP:001": ["project-management"], // Develop project plan
  "OP:002": ["project-management"], // Apply project-management tools to monitor and communicate pr
  "OP:159": ["project-management"], // Evaluate project results
  "OP:015": ["purchasing-vendors"], // Explain the nature and scope of purchasing
  "OP:016": ["purchasing-vendors", "ucc-sales"], // Place orders/reorders
  "OP:031": ["purchasing-vendors"], // Maintain inventory of supplies
  "OP:246": ["ethical-supply-chain-purchasing", "purchasing-vendors", "conflict-of-interest"], // Discuss the importance of utilizing ethical purchasing metho
  "OP:247": ["purchasing-vendors"], // Explain the impact of the purchasing process on productivity
  "OP:160": ["purchasing-vendors", "contract-formation"], // Manage the bid process in purchasing
  "OP:161": ["purchasing-vendors", "operations-process-supply-chain"], // Select vendors
  "OP:162": ["purchasing-vendors"], // Evaluate vendor performance
  "OP:017": ["operations-process-supply-chain"], // Explain the concept of production
  "OP:163": ["quality-management", "operations-process-supply-chain"], // Identify quality-control measures
  "OP:164": ["quality-management"], // Utilize quality control methods at work
  "OP:019": ["quality-management"], // Describe crucial elements of a quality culture
  "OP:652": ["quality-management", "purchasing-vendors", "warranties"], // Resolve problems with suppliers' quality issues
  "OP:024": ["business-finance-budgeting", "operations-process-supply-chain"], // Explain the nature of overhead/operating costs
  "OP:025": ["business-finance-budgeting", "operations-process-supply-chain"], // Explain employee's role in expense control
  "OP:228": ["operations-process-supply-chain"], // Organize and prioritize work
  "OP:230": ["operations-process-supply-chain"], // Coordinate work with that of team members
  "OP:196": ["operations-process-supply-chain"], // Coordinate activities with those of other departments
  "OP:354": ["operations-process-supply-chain"], // Monitor and ensure completion of delegated tasks
  "OP:355": ["operations-process-supply-chain"], // Streamline work processes
  "OP:442": ["security-and-asset-protection", "operations-process-supply-chain"], // Comply with policies and procedures for use of property and 
  "OP:443": ["operations-process-supply-chain"], // Explain the concept of supply chain
  "OP:444": ["operations-process-supply-chain"], // Explain the benefits of supply chain collaboration
  "PD:002": ["professional-development-career"], // Maintain appropriate personal appearance
  "PD:009": ["professional-development-career"], // Demonstrate systematic behavior
  "PD:018": ["professional-development-career"], // Set personal goals
  "PD:179": ["professional-development-career"], // Balance personal and professional responsibilities
  "PD:250": ["compliance-spirit-of-law", "ethics-codes-of-conduct", "professional-development-career"], // Adhere to company protocols and policies
  "PD:251": ["ethics-codes-of-conduct", "professional-development-career"], // Follow rules of conduct
  "PD:252": ["organizational-culture-politics", "agency-authority", "professional-development-career"], // Follow chain of command
  "PD:254": ["strategic-managerial-planning", "professional-development-career"], // Determine the nature of organizational goals
  "PD:255": ["strategic-managerial-planning", "team-leadership-motivation"], // Ascertain employee's role in meeting organizational goals
  "PD:126": ["change-management", "professional-development-career"], // Explain the need for innovation skills
  "PD:017": ["professional-development-career"], // Make decisions
  "PD:077": ["professional-development-career"], // Demonstrate problem-solving skills
  "PD:012": ["professional-development-career"], // Demonstrate appropriate creativity
  "PD:019": ["professional-development-career"], // Use time-management skills
  "PD:013": ["professional-development-career"], // Assess personal interests and skills needed for success in b
  "PD:020": ["professional-development-career"], // Analyze employer expectations in the business environment
  "PD:021": ["employment-law-discrimination", "workplace-safety-osha", "professional-development-career"], // Explain the rights of workers
  "PD:022": ["professional-development-career"], // Identify sources of career information
  "PD:023": ["professional-development-career"], // Identify tentative occupational interest
  "PD:025": ["professional-development-career"], // Explain employment opportunities in business
  "PD:066": ["professional-development-career"], // Explain career opportunities in entrepreneurship
  "PD:026": ["professional-development-career"], // Utilize job-search strategies
  "PD:027": ["professional-development-career"], // Complete a job application
  "PD:028": ["professional-development-career"], // Interview for a job
  "PD:029": ["professional-development-career"], // Write a follow-up letter after job interviews
  "PD:030": ["professional-development-career"], // Write a cover letter
  "PD:031": ["professional-development-career"], // Prepare a resume
  "PD:037": ["professional-development-career"], // Use networking techniques to identify employment opportuniti
  "PD:032": ["professional-development-career"], // Describe techniques for obtaining work experience (e.g., vol
  "PD:033": ["professional-development-career"], // Explain the need for ongoing education as a worker
  "PD:034": ["professional-development-career"], // Explain possible advancement patterns for jobs
  "PD:035": ["professional-development-career"], // Identify skills needed to enhance career progression
  "PD:036": ["professional-development-career"], // Utilize resources that can contribute to professional develo
  "SM:001": ["strategic-managerial-planning"], // Explain the concept of management
  "SM:100": ["strategic-managerial-planning"], // Explain factors that affect management
  "SM:075": ["risk-management", "legal-risks-liability"], // Explain the nature of risk management
  "SM:076": ["risk-management", "workplace-safety-osha"], // Conduct a risk assessment of an event
  "BL:159": ["dispute-resolution", "contract-remedies-damages"], // Describe factors affecting the settlement of legal matters
  "BL:160": ["dispute-resolution", "legal-system-sources-of-law"], // Describe the litigation process
  "BL:161": ["dispute-resolution", "conflict-negotiation"], // Discuss the arbitration/mediation process
  "CO:185": ["written-communication"], // Write analytical reports (i.e., reports that examine a probl
  "CO:186": ["written-communication"], // Write research reports
  "FI:541": ["accounting-financial-statements", "business-finance-budgeting"], // Interpret cash-flow statements
  "NF:130": ["information-data-analysis"], // Utilize project-management software
  "NF:264": ["information-data-analysis", "security-and-asset-protection"], // Adhere to data change best practices
  "OP:339": ["legal-risks-liability", "operations-process-supply-chain", "workplace-safety-osha"], // Discuss legal considerations in operations
  "OP:517": ["security-and-asset-protection", "digital-communications-risk", "intellectual-property"], // Comply with strategies for protecting business' digital asse
  "OP:518": ["privacy-data-protection", "security-and-asset-protection"], // Comply with strategies to protect digital customer data (e.g
  "OP:250": ["purchasing-vendors", "ucc-sales"], // Describe types of purchase orders
  "OP:336": ["purchasing-vendors"], // Discuss types of inventory
  "OP:327": ["operations-process-supply-chain"], // Discuss the nature of business analysis
  "OP:474": ["operations-process-supply-chain"], // Discuss business process thinking and its impact
  "OP:475": ["operations-process-supply-chain"], // Describe the factors that influence business process design
  "OP:476": ["operations-process-supply-chain"], // Explain the causes of business process changes
  "OP:477": ["operations-process-supply-chain", "business-environment-profit-risk"], // Explain the impact of supply chains on business performance
  "OP:479": ["operations-process-supply-chain"], // Describe supply chain networks
  "OP:480": ["operations-process-supply-chain", "international-trade-law", "global-business-culture"], // Discuss global supply chain issues
  "OP:303": ["operations-process-supply-chain"], // Discuss the nature of supply chain management
  "OP:677": ["ethical-supply-chain-purchasing", "operations-process-supply-chain", "corporate-social-responsibility"], // Discuss ethical considerations in supply chain management
  "OP:478": ["operations-process-supply-chain", "information-data-analysis"], // Describe the impact of technology on supply chain management
  "OP:241": ["purchasing-vendors", "operations-process-supply-chain"], // Maintain vendor/supplier relationships
  "OP:337": ["purchasing-vendors", "conflict-negotiation", "contract-formation"], // Negotiate terms with vendors in business
  "PD:297": ["professional-development-career"], // Discuss employment opportunities in business management and 
  "SM:063": ["strategic-managerial-planning", "business-environment-profit-risk"], // Discuss the nature of managerial planning
  "SM:064": ["strategic-managerial-planning"], // Explain managerial considerations in organizing
  "SM:065": ["strategic-managerial-planning"], // Describe managerial considerations in staffing
  "SM:066": ["strategic-managerial-planning"], // Discuss managerial considerations in directing
  "SM:004": ["strategic-managerial-planning"], // Describe the nature of managerial control (control process, 
  "SM:094": ["change-management"], // Describe relationship among innovation, learning, and change
  "SM:095": ["change-management", "strategic-managerial-planning", "team-leadership-motivation"], // Explain the nature of change management
  "SM:096": ["change-management"], // Explain the change-management lifecycle
  "KM:001": ["knowledge-management", "information-data-analysis"], // Explain the nature of knowledge management
  "KM:002": ["data-information-ethics", "confidentiality-trade-secrets", "knowledge-management"], // Discuss the role of ethics in knowledge management
  "KM:003": ["knowledge-management", "information-data-analysis", "security-and-asset-protection"], // Explain the use of technology in knowledge management
  "KM:004": ["intellectual-property", "confidentiality-trade-secrets", "privacy-data-protection"], // Explain legal considerations for knowledge management
  "KM:005": ["knowledge-management", "human-resources-management"], // Identify techniques that can be used to capture and transfer
  "KM:018": ["knowledge-management", "information-data-analysis"], // Apply knowledge management processes
  "PJ:005": ["project-management"], // Initiate project
  "PJ:006": ["project-management"], // Prepare work breakdown structure (WBS)
  "PJ:009": ["project-management"], // Execute and control projects
  "PJ:007": ["project-management"], // Manage project team
  "PJ:010": ["project-management"], // Manage project schedule
  "PJ:008": ["project-management"], // Close project
  "QM:001": ["quality-management"], // Explain the nature of quality management
  "QM:002": ["quality-management"], // Describe the nature of quality management frameworks (e.g., 
  "QM:003": ["quality-management"], // Discuss the need for continuous improvement of the quality p
  "QM:012": ["ethics-codes-of-conduct", "quality-management", "product-liability"], // Discuss ethical considerations in quality management
  "RM:041": ["ethics-codes-of-conduct", "risk-management", "ethical-dilemma-decision-making"], // Explain the role of ethics in risk management
  "RM:042": ["risk-management", "security-and-asset-protection", "privacy-data-protection"], // Describe the use of technology in risk management
  "RM:043": ["legal-risks-liability", "risk-management", "compliance-spirit-of-law"], // Discuss legal considerations affecting risk management
  "RM:092": ["risk-management", "international-trade-law", "global-business-culture"], // Describe international considerations affecting risk managem
};

export function clustersFor(code: string): DoctrineCluster[] {
  const ids = PI_CONCEPTS[code];
  if (!ids) return [];
  const found: DoctrineCluster[] = [];
  for (const id of ids) {
    const cluster = CLUSTERS[id];
    if (cluster) found.push(cluster);
  }
  return found;
}
