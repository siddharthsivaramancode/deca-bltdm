// Original practice cases written for Verdict in the 2026-27 BLTDM format.
// Not DECA material: past official events are linked from the Library instead.
//
// Built the way DECA's own packets are: the team plays two employees with real job titles, the
// judge is a title and never a name, one business, one arguable decision, numbers but no math,
// the ask restated at the end, a standard meeting paragraph, and two scripted judge questions.
// Indicators are real codes from the 2026-27 BMA list (see pisOfficial.ts), most from the
// case's instructional area.

export type CaseLevel = "district" | "state" | "icdc";

export interface PracticeCase {
  id: string;
  /** The company, written in capitals the way DECA writes it */
  title: string;
  /** one line for the shelf */
  hook: string;
  level: CaseLevel;
  /** the instructional area printed on the cover */
  area: string;
  /** the judge's title, e.g. "owner" (never a name) */
  judge: string;
  /** paragraph 1: who you are, the company, and what the judge (title) wants */
  role: string;
  /** the background, how things work now, and the complication */
  situation: string[];
  /** the ask, restated */
  task: string;
  /** five indicator codes */
  pis: string[];
  /** the judge's two scripted questions */
  questions: [string, string];
  color: string;
}

/** The closing paragraph every DECA case ends with, written for this case's judge. */
export const meetingLine = (c: PracticeCase) =>
  `You will present your ideas to the ${c.judge} (judge) in a meeting in the ${c.judge}'s office. The ${c.judge} (judge) will start the meeting by greeting you and asking to hear your ideas. Once you have presented and answered the ${c.judge}'s (judge's) questions, the ${c.judge} (judge) will end the meeting by thanking you for your work.`;

export const PRACTICE_CASES: PracticeCase[] = [
  /* ───────────── District: one location or a small chain, one clear decision ───────────── */
  {
    id: "corner-slice",
    title: "CORNER SLICE PIZZA",
    hook: "Should every delivery driver become an independent contractor?",
    level: "district",
    area: "Business Law",
    judge: "owner",
    color: "#f7d774",
    role: "You are to assume the roles of the operations manager and the human resources manager for CORNER SLICE PIZZA, a family-owned pizzeria with three locations in one city. The owner (judge) wants your team to analyze a plan to change the status of the company's delivery drivers and make a recommendation.",
    situation: [
      "CORNER SLICE PIZZA has been open for 14 years. It employs 22 delivery drivers across its three locations. The drivers are part-time employees who earn an hourly wage plus tips, use their own cars and are reimbursed for mileage. They wear CORNER SLICE shirts, follow a set delivery schedule and are trained by the shift manager.",
      "Food and fuel costs have risen sharply over the last year, and delivery orders now make up 45% of sales. A friend of the owner who runs a sandwich shop recently switched all of her drivers to independent contractors. She told the owner that she no longer pays payroll taxes, workers' compensation insurance or overtime for those drivers, and that she saved about $38,000 in the first year.",
      "The owner (judge) would like to do the same thing. Under the plan, drivers would sign a contractor agreement, be paid a flat fee per delivery and keep their tips. They would still wear the company shirt and follow the shift schedule so that customers get the same fast service. Several drivers have worked for CORNER SLICE for more than five years, and two have said they rely on the steady hourly pay.",
      "The owner (judge) believes the plan is legal because the drivers will sign the agreement willingly. You are not so sure. Whether a worker is an employee or a contractor depends on how much control the business has over the work, not only on what the paperwork says.",
    ],
    task: "The owner (judge) wants your team to explain the legal issues involved in changing the drivers' status, the effect on the business's profit and on its relationship with its drivers, and to recommend whether CORNER SLICE PIZZA should go ahead with the plan.",
    pis: ["BL:001", "BL:072", "BL:002", "EC:010", "HR:411"],
    questions: [
      "If a contractor driver has an accident while delivering one of our pizzas, who is responsible?",
      "If we don't make this change, how else could we lower our delivery costs?",
    ],
  },
  {
    id: "happy-tails",
    title: "HAPPY TAILS GROOMING",
    hook: "A small cut, an angry post and a no-refund policy",
    level: "district",
    area: "Customer Relations",
    judge: "owner",
    color: "#a6dcc8",
    role: "You are to assume the roles of the customer service manager and the grooming manager for HAPPY TAILS GROOMING, a pet grooming business with two salons. The owner (judge) wants your team to decide how to respond to an upset customer and whether the salon's refund policy should change.",
    situation: [
      "HAPPY TAILS GROOMING has a loyal following and more than 1,200 five-star reviews online. Its brand promise, printed on every receipt, is \"We treat your pet like family.\" A full groom costs between $65 and $110 depending on the size of the dog.",
      "Every customer signs a service form before the first visit. The form says that small nicks can happen when grooming a moving animal and that HAPPY TAILS does not give refunds for minor grooming injuries. Groomers are trained to report any injury to the customer at pickup.",
      "Last Saturday, a groomer accidentally made a small cut near a terrier's ear. The groomer cleaned it, but the front desk was busy and nobody told the customer. The customer found the cut at home, took the dog to a veterinarian and paid a $140 bill. She then posted photos of the cut on social media with the comment, \"Like family? They didn't even tell me.\" The post has been shared more than 600 times.",
      "The customer has asked for a full refund of the $85 groom and payment of the vet bill. The owner (judge) points out that the signed form clearly says no refunds for minor injuries, and worries that paying would encourage other customers to ask for money. The grooming manager notes that the real problem was that the injury was not reported, which broke the salon's own procedure.",
    ],
    task: "The owner (judge) wants your team to recommend how HAPPY TAILS GROOMING should respond to this customer, explain the reasons behind the response, and recommend any changes to the policy or procedures.",
    pis: ["CR:010", "CR:007", "CR:001", "CR:017", "BL:069"],
    questions: [
      "Should we reply to her social media post publicly, or only contact her privately?",
      "How do we make sure every groomer reports an injury, even on our busiest days?",
    ],
  },
  {
    id: "brightline-print",
    title: "BRIGHTLINE PRINT SHOP",
    hook: "The one employee who knows everything is leaving to compete with you",
    level: "district",
    area: "Knowledge Management",
    judge: "owner",
    color: "#c4bdf2",
    role: "You are to assume the roles of the production manager and the office manager for BRIGHTLINE PRINT SHOP, a commercial printing business that prints signs, banners and marketing materials for local businesses. The owner (judge) wants your team to recommend how to keep the knowledge of a departing employee inside the company.",
    situation: [
      "BRIGHTLINE has 11 employees and about 300 business customers. Its senior press operator has worked there for 19 years. He knows the exact settings that make BRIGHTLINE's colors match customer logos, the quirks of each of the shop's four presses and the contact person at nearly every major customer. Very little of this is written down.",
      "Last week he gave six weeks' notice. He plans to open his own small print shop across town. He did not sign a non-compete agreement when he was hired, and in this state such agreements are rarely enforced for production workers anyway.",
      "The owner (judge) wants to move quickly. One idea is to require him to write a full manual of press settings and procedures before he leaves, and to copy his customer contact list from his work email. Another idea is to pay him a $3,000 bonus to train two other operators for his final six weeks. The owner (judge) is also considering asking him to sign an agreement promising not to contact BRIGHTLINE customers for one year.",
      "The office manager is worried that pushing too hard will make his last weeks tense and could lead him to take more customers with him. The production manager points out that some of what he knows came from his own experience and may not belong to BRIGHTLINE at all.",
    ],
    task: "The owner (judge) wants your team to recommend how BRIGHTLINE PRINT SHOP should capture and transfer the operator's knowledge, explain what the company can and cannot fairly claim as its own, and explain how to handle his departure.",
    pis: ["KM:001", "KM:005", "KM:004", "BL:051", "EI:128"],
    questions: [
      "Is his customer list our property or his?",
      "How do we keep this from happening again with our other experienced employees?",
    ],
  },
  {
    id: "maple-street-books",
    title: "MAPLE STREET BOOKS",
    hook: "Pay the local suppliers late to afford the holidays?",
    level: "district",
    area: "Financial Analysis",
    judge: "owner",
    color: "#f5a9b8",
    role: "You are to assume the roles of the store manager and the bookkeeper for MAPLE STREET BOOKS, an independent bookstore with a small café. The owner (judge) wants your team to analyze the store's cash flow problem and recommend how to pay for holiday inventory.",
    situation: [
      "MAPLE STREET BOOKS earns about 35% of its yearly sales between mid-November and the end of December. To be ready, it must order about $60,000 of books and gifts by October 15. Right now the store has $22,000 in its bank account.",
      "The store's largest bills are owed to book distributors, which give 60 days to pay, and to eight small local suppliers: a bakery that supplies the café, a coffee roaster, two artists who make greeting cards and four craftspeople who make gifts. The local suppliers are paid within 15 days, as agreed when the store opened.",
      "The owner (judge) has an idea. If the store waits 60 days to pay the local suppliers instead of 15, it would keep about $14,000 more in the bank during October and November. The owner (judge) points out that large stores often pay small suppliers late and that the suppliers are unlikely to stop working with a store that sells so much of their product. The store also has a $25,000 line of credit at the bank that charges 11% interest, which the owner (judge) would rather not use.",
      "The bookkeeper knows that two of the suppliers have said they depend on MAPLE STREET's quick payments to cover their own costs. The store markets itself as \"proudly local,\" and the suppliers are featured on a wall near the register.",
    ],
    task: "The owner (judge) wants your team to explain what the store's cash flow shows, analyze the options for paying for holiday inventory, including delaying payments to local suppliers, and recommend what MAPLE STREET BOOKS should do.",
    pis: ["FI:091", "FI:541", "FI:355", "EC:010", "EI:128"],
    questions: [
      "If we do pay the local suppliers later, how should we tell them?",
      "Is using the line of credit a sign that the business is in trouble?",
    ],
  },

  /* ───────────── State: a chain or a large organization, wider stakes ───────────── */
  {
    id: "northline-outfitters",
    title: "NORTHLINE OUTFITTERS",
    hook: "A cheaper jacket factory, and reports nobody can confirm",
    level: "state",
    area: "Operations",
    judge: "vice president of merchandising",
    color: "#a6dcc8",
    role: "You are to assume the roles of the director of sourcing and the director of sustainability for NORTHLINE OUTFITTERS, an outdoor clothing and gear retailer with 220 stores. The vice president of merchandising (judge) wants your team to recommend whether to move production of the company's best-selling jacket to a new supplier.",
    situation: [
      "NORTHLINE's private label down jacket, the Ridgeback, sells about 400,000 units a year at $189. It is made by a factory NORTHLINE has worked with for nine years. That factory has raised its price twice in two years, and the Ridgeback's profit margin has fallen from 52% to 41%.",
      "A new supplier has offered to make the same jacket for 23% less, with delivery in time for the fall season. Its samples passed NORTHLINE's quality tests. However, a human rights group recently published a report claiming that some factories in the supplier's region pressure workers to put in unpaid overtime. The report does not name this supplier.",
      "NORTHLINE hired an outside firm to audit the new factory. The audit found clean working conditions and proper safety equipment, but noted that the factory announced the visit two weeks in advance and that worker interviews took place with managers present. The auditors called the results \"inconclusive.\"",
      "NORTHLINE's website says the company is \"committed to responsibly made gear,\" and its customers tend to care about where products come from. The vice president of merchandising (judge) points out that switching suppliers would add about $14 million a year in profit and that the old factory's price increases are not sustainable. The vice president (judge) needs a decision before orders for next fall must be placed in six weeks.",
    ],
    task: "The vice president of merchandising (judge) wants your team to analyze the costs, benefits and risks of moving Ridgeback production to the new supplier, explain the ethical issues involved, and recommend what NORTHLINE OUTFITTERS should do.",
    pis: ["OP:677", "OP:161", "OP:480", "OP:477", "EC:106"],
    questions: [
      "What would it take for you to feel confident about this supplier?",
      "If a news story links us to unpaid overtime next year, what do we say?",
    ],
  },
  {
    id: "clearpath-bank",
    title: "CLEARPATH BANK",
    hook: "A hiring tool that saves weeks, and ranks some applicants lower",
    level: "state",
    area: "Human Resources Management",
    judge: "chief operating officer",
    color: "#c4bdf2",
    role: "You are to assume the roles of the director of talent acquisition and the director of compliance for CLEARPATH BANK, a regional bank with 140 branches. The chief operating officer (judge) wants your team to evaluate a software tool that screens job applicants and recommend whether the bank should use it.",
    situation: [
      "CLEARPATH hires about 900 people a year, mostly tellers and customer service staff, and receives more than 40,000 applications. Recruiters currently read every application, and it takes an average of 34 days to fill a position. Branches have complained that they are short-staffed for weeks at a time.",
      "A software company has offered CLEARPATH a screening tool that reads applications and ranks applicants from best fit to worst fit. In a three-month trial at 20 branches, the tool cut the time to fill a position to 12 days, and new hires chosen from the top of its rankings stayed with the bank longer.",
      "During the trial, the talent acquisition team noticed that applicants with gaps in their work history were almost always ranked near the bottom, even when they had strong banking experience. Many of these applicants had taken time off to care for children or family members, or for military service. The software company says the tool does not look at age, gender or race, and that it learned what a \"good hire\" looks like from CLEARPATH's own hiring records from the past ten years.",
      "The chief operating officer (judge) likes the results and wants to roll out the tool at all 140 branches next quarter. The software company will not share exactly how the tool scores applicants, saying the method is a trade secret.",
    ],
    task: "The chief operating officer (judge) wants your team to analyze the benefits and risks of using the screening tool, explain the ethical and legal concerns, and recommend whether and how CLEARPATH BANK should use it.",
    pis: ["HR:411", "HR:412", "HR:410", "EI:017", "BL:001"],
    questions: [
      "Can we use the tool and still have recruiters make the final decision?",
      "What should we tell applicants about how their applications are screened?",
    ],
  },
  {
    id: "freshcart",
    title: "FRESHCART",
    hook: "Higher delivery fees during storms: smart pricing or gouging?",
    level: "state",
    area: "Risk Management",
    judge: "chief executive officer",
    color: "#f7d774",
    role: "You are to assume the roles of the director of pricing and the director of risk management for FRESHCART, a grocery delivery app that operates in 40 cities. The chief executive officer (judge) wants your team to analyze a proposal to raise delivery fees during severe weather and recommend what FRESHCART should do.",
    situation: [
      "FRESHCART customers order groceries in the app, and independent shoppers pick up and deliver the orders. The standard delivery fee is $5.99. During major storms, orders can triple while fewer shoppers are willing to drive, and some customers wait more than eight hours for their groceries.",
      "The pricing team has proposed a \"storm priority fee\" of up to $24.99 that would apply automatically when orders spike during severe weather. Customers who pay the fee would get their orders first, and most of the fee would go to shoppers to encourage more of them to work. In a test in two cities during a snowstorm, the number of available shoppers rose by 60%.",
      "Several states have price gouging laws that limit price increases on necessities such as food and water during a declared emergency. The laws differ from state to state, and it is unclear whether a delivery fee counts as part of the price of food. After the test, a local news station ran a story about an elderly customer who paid $31 in fees for a $40 grocery order during the storm.",
      "The chief executive officer (judge) believes the fee is fair because it helps get more shoppers on the road when customers need them most. The chief executive officer (judge) wants to launch the fee in all 40 cities before winter.",
    ],
    task: "The chief executive officer (judge) wants your team to analyze the risks and benefits of the storm priority fee, explain the legal and ethical issues involved, and recommend whether and how FRESHCART should use it.",
    pis: ["RM:041", "RM:043", "SM:075", "EC:006", "EC:011"],
    questions: [
      "Should the fee be different for customers who are elderly or have disabilities?",
      "How do we explain the fee to customers before they see it at checkout?",
    ],
  },
  {
    id: "summit-appliances",
    title: "SUMMIT HOME APPLIANCES",
    hook: "A latch that breaks, but hurts nobody. Tell everyone, or fix it quietly?",
    level: "state",
    area: "Quality Management",
    judge: "senior vice president of operations",
    color: "#f5a9b8",
    role: "You are to assume the roles of the director of quality assurance and the director of customer care for SUMMIT HOME APPLIANCES, a company that makes and sells kitchen appliances across the country. The senior vice president of operations (judge) wants your team to recommend how SUMMIT should handle a defect in one of its dishwashers.",
    situation: [
      "SUMMIT sold about 310,000 units of its Model D400 dishwasher over the last two years. The D400 carries a one-year warranty and is sold through large home-improvement stores. It has been one of SUMMIT's best-reviewed products.",
      "Customer care has noticed a pattern. About 4% of D400 owners report that the door latch breaks between 13 and 20 months after purchase, just after the warranty ends. When the latch breaks, the dishwasher will not start. The quality team found that a plastic part in the latch wears out faster than designed. The defect does not create any safety risk, and a redesigned metal part is already being used in new production.",
      "Replacing the latch costs SUMMIT about $45 per repair. Customers whose warranty has ended are currently told the repair will cost them about $180, including the service visit. Several have left angry reviews saying the D400 was \"built to fail.\"",
      "The senior vice president of operations (judge) is considering three options: quietly fixing the latch for free for any customer who complains, publicly announcing a free repair program for all D400 owners, or doing nothing because the warranty has ended and the product is safe. A public program could cost up to $560,000 if every affected owner responded. The senior vice president (judge) is concerned that a public announcement could hurt sales of SUMMIT's other products.",
    ],
    task: "The senior vice president of operations (judge) wants your team to analyze the options, explain the quality management and ethical issues involved, and recommend how SUMMIT HOME APPLIANCES should handle the D400 latch defect.",
    pis: ["QM:001", "QM:012", "QM:003", "OP:163", "CR:017"],
    questions: [
      "If we only fix it for customers who complain, is that fair to everyone else?",
      "How do we keep a defect like this from reaching customers in the future?",
    ],
  },

  /* ───────────── ICDC: global companies, public exposure, harder trade-offs ───────────── */
  {
    id: "lumina-cosmetics",
    title: "LUMINA COSMETICS",
    hook: "AI before-and-after photos that perform better than real ones",
    level: "icdc",
    area: "Marketing",
    judge: "chief marketing officer",
    color: "#f5a9b8",
    role: "You are to assume the roles of the global director of digital marketing and the director of brand integrity for LUMINA COSMETICS, a skincare and beauty brand sold in 60 countries. The chief marketing officer (judge) wants your team to recommend whether LUMINA should use AI-generated images in its advertising.",
    situation: [
      "LUMINA's best-selling product is a $68 overnight repair serum. Its advertising has always used before-and-after photos of real customers, which customers say they trust. Finding customers with dramatic results, getting their permission and photographing them costs LUMINA about $2.1 million a year.",
      "The digital marketing team recently tested ads that used AI-generated before-and-after images of people who do not exist. The images were based on the average results seen in LUMINA's clinical study and were labeled in small print as \"illustrative.\" In a four-week test in three countries, the AI ads produced 38% more sales than the ads with real customers and cost a fraction as much to make.",
      "Laws on AI-generated images in advertising differ widely. One of LUMINA's large markets now requires a clear label on any ad that uses digitally created people, while others have no rules at all. Several beauty influencers have recently been criticized for using filters without saying so, and a consumer group has called for a boycott of brands that use \"fake faces.\"",
      "LUMINA's brand promise is \"Real skin. Real results.\" The chief marketing officer (judge) argues that the AI images show results the serum actually delivers on average, and that competitors will start using the technology whether LUMINA does or not. The board expects a decision on next year's global advertising plan in one month.",
    ],
    task: "The chief marketing officer (judge) wants your team to analyze the benefits and risks of using AI-generated images in LUMINA's advertising around the world, explain the ethical issues involved, and make a recommendation the company can apply in all 60 countries.",
    pis: ["MK:019", "MK:014", "EC:110", "EI:038", "BL:001"],
    questions: [
      "Is a small \"illustrative\" label enough, or is it misleading anyway?",
      "If one country bans these images and another doesn't, should we have one global rule or different rules by country?",
    ],
  },
  {
    id: "atlas-freight",
    title: "ATLAS FREIGHT",
    hook: "A small payment would clear customs in two days instead of three weeks",
    level: "icdc",
    area: "Economics",
    judge: "chief executive officer",
    color: "#f7d774",
    role: "You are to assume the roles of the vice president of international operations and the director of ethics and compliance for ATLAS FREIGHT, a logistics company that moves goods for manufacturers and retailers in 30 countries. The chief executive officer (judge) wants your team to recommend how ATLAS should handle delays in a new market.",
    situation: [
      "Eight months ago, ATLAS opened operations in a fast-growing country to serve three large electronics customers. The market is expected to bring in $40 million in revenue a year within five years. ATLAS promised its customers that shipments would clear customs within five days.",
      "Instead, ATLAS shipments are taking an average of 19 days to clear. A competitor's shipments clear in two or three days. A local customs broker has told ATLAS's country manager that the competitor pays customs clerks a \"processing fee\" of about $50 per shipment to stamp paperwork that is already complete. The broker says this is a normal part of doing business there and that ATLAS will keep losing time until it does the same.",
      "In the United States, where ATLAS is based, the law forbids bribing foreign officials to win or keep business, but it has a narrow exception for small \"facilitating payments\" made to speed up routine government actions. Several other countries where ATLAS operates ban these payments completely. ATLAS's code of conduct says employees must \"never offer anything of value to influence a government official,\" but it does not mention facilitating payments.",
      "One of the three electronics customers has warned that it will move its business to the competitor if delays continue past next quarter. The chief executive officer (judge) does not want to break the law, but also does not want to lose the market over what the broker calls a routine tip.",
    ],
    task: "The chief executive officer (judge) wants your team to analyze the economic and ethical issues involved, explain the risks of each option, and recommend how ATLAS FREIGHT should handle customs delays in this country and what its global policy should be.",
    pis: ["EC:140", "EC:113", "EC:110", "BL:126", "RM:092"],
    questions: [
      "If the payment is legal under U.S. law, why shouldn't we make it?",
      "What do we tell the customer who is threatening to leave?",
    ],
  },
  {
    id: "verity-wearables",
    title: "VERITY WEARABLES",
    hook: "Users agreed to share 'anonymized' data. Should you sell it to insurers?",
    level: "icdc",
    area: "Information Management",
    judge: "president",
    color: "#a6dcc8",
    role: "You are to assume the roles of the director of data strategy and the chief privacy officer for VERITY WEARABLES, a company that makes fitness tracking watches and an app used by 12 million people in 25 countries. The president (judge) wants your team to analyze an offer to buy the company's user data and make a recommendation.",
    situation: [
      "VERITY's watches track steps, heart rate, sleep and location. The watch sells for $149, and about 30% of users pay $7.99 a month for premium features in the app. Sales growth has slowed to 3% a year as competitors have released cheaper watches.",
      "Two companies want to buy VERITY's data. A large health insurance company has offered $18 million a year for anonymized activity and sleep data, which it would use to design wellness programs and set prices. A city planning firm has offered $4 million a year for anonymized location data to help cities plan bike lanes and parks. Together, the offers would increase VERITY's profit by about 40%.",
      "VERITY's terms of service, which every user accepts, say the company may share \"anonymized and aggregated data with partners.\" Few users read the terms. Privacy researchers have shown that location data can sometimes be traced back to individual people, even after names are removed, by matching where a person sleeps and works. Privacy laws differ among VERITY's 25 countries, and some require users to give separate permission before their health data is shared.",
      "The president (judge) believes users have already agreed to this kind of sharing and that the city planning offer in particular does public good. The chief privacy officer is concerned that users would feel betrayed if they learned their health data was helping an insurer set prices.",
    ],
    task: "The president (judge) wants your team to analyze the benefits and risks of selling VERITY's user data, explain the legal and ethical issues involved, and recommend whether to accept either offer and under what conditions.",
    pis: ["NF:111", "NF:076", "NF:150", "OP:518", "CR:017"],
    questions: [
      "If users already agreed in our terms of service, why would we need to ask them again?",
      "Is there a way to earn money from our data that users would actually welcome?",
    ],
  },
  {
    id: "kestrel-air",
    title: "KESTREL AIR",
    hook: "Cut 18 small-town routes, some with no other air service?",
    level: "icdc",
    area: "Strategic Management",
    judge: "chief executive officer",
    color: "#c4bdf2",
    role: "You are to assume the roles of the director of network planning and the director of community relations for KESTREL AIR, a regional airline with 90 aircraft serving 64 cities. The chief executive officer (judge) wants your team to recommend how KESTREL should respond to a pilot shortage that will force it to cut flights.",
    situation: [
      "Like many airlines, KESTREL cannot hire pilots fast enough. Larger airlines are offering higher pay, and 70 KESTREL pilots have left in the past year. The airline will have to cut about 15% of its flights starting in six months.",
      "The network planning team has identified 18 routes to small cities that lose a combined $11 million a year. Cutting them would solve most of the pilot problem and return KESTREL to profit. For six of these cities, KESTREL is the only airline, and the nearest other airport is more than three hours away by car. Local hospitals, universities and two large manufacturers in those cities rely on the flights.",
      "Five of the six cities are served under a government program that pays KESTREL a subsidy to keep flying there. The program ends in 14 months unless it is renewed, and its future is uncertain. Mayors from several of the cities have contacted KESTREL, and a state senator has asked the airline to \"remember the communities that built it.\" KESTREL began 40 years ago as a two-plane airline in one of these towns.",
      "The chief executive officer (judge) is weighing the airline's survival against its responsibility to the communities it serves. Investors expect a plan within the month, and any change must be explained to employees, customers, communities and government officials at the same time.",
    ],
    task: "The chief executive officer (judge) wants your team to recommend which flights KESTREL AIR should cut or keep, explain how the change should be planned and managed, and explain how the airline should balance its business needs with its responsibility to the communities it serves.",
    pis: ["SM:095", "SM:063", "EC:070", "EC:008", "EI:137"],
    questions: [
      "Should we tell the six communities before or after we announce to investors?",
      "If the government subsidy program is renewed, would your recommendation change?",
    ],
  },
];

export const caseById = (id?: string | null) => PRACTICE_CASES.find((c) => c.id === id) ?? PRACTICE_CASES[0];
export const casesAt = (level: CaseLevel) => PRACTICE_CASES.filter((c) => c.level === level);

export const CURRENT_CASE = "verdict.case.current";
