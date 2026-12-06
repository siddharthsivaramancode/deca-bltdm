// The Library's bookcase: one shelf per competition level, one book per year.
// DECA owns the official cases, so their books open a summary here and the PDF on DECA's site.
// The one-line scenario notes are our own paraphrase, not DECA's wording.

export type ShelfLevel = "district" | "state" | "icdc";

export interface DecaBook {
  year: number;
  label: string; // e.g. "District Event", "ICDC Preliminary"
  level: ShelfLevel;
  about?: string;
  pdf: string;
}

const A = "https://cdn.prod.website-files.com/635c470cc81318fc3e9c1e0e/";
const B = "https://cdn.prod.website-files.com/614e10e1200f163424ddb67c/";

export const DECA_BOOKS: DecaBook[] = [
  { year: 2026, label: "District Event", level: "district", about: "A restaurant chain and a kids-eat-free promotion", pdf: `${A}69a1edf5d70a4e2b3dc50e8c_DECA_BLTDM_2026_District_Event.pdf` },
  { year: 2026, label: "District Sample", level: "district", about: "DECA's sample event for the new 2026 format and judge form", pdf: `${A}6a4553b0a8b3699a2eaf25dc_DECA_BLTDM_2026_District_Event_Sample.pdf` },
  { year: 2025, label: "District Event", level: "district", pdf: `${A}67c1d9b437877f221a6536c8_DECA_BLTDM_2025_District_Event.pdf` },
  { year: 2024, label: "District Event", level: "district", about: "A music studio and the red flags in a job applicant", pdf: `${A}65dca740622fb7dc57b6d180_DECA_BLTDM_2024_District_Event.pdf` },
  { year: 2023, label: "District Event", level: "district", about: "A solar installer and the ethics of its marketing campaign", pdf: `${A}63fcd06a18da851ad5a59293_DECA_BLTDM_2023_District_Event_CR.pdf` },
  { year: 2022, label: "District Event", level: "district", about: "A marketing firm and social-media ethics", pdf: "https://assets-global.website-files.com/635c470cc81318fc3e9c1e0e/639b7205473911ab31a4641c_DECA_BLTDM_2022_District_Event.pdf" },
  { year: 2020, label: "District Event", level: "district", about: "An event-production company where HR and operations face ethical dilemmas", pdf: `${A}639b71b3f30634713d8f7f2d_DECA_BLTDM_2020_District_Event.pdf` },
  { year: 2018, label: "District Event", level: "district", pdf: `${A}6397d4f06039a04dd66037f8_DECA_BLTDM_2018_District_Event.pdf` },
  { year: 2017, label: "District Event", level: "district", about: "Customer complaints and keeping a brand's promise", pdf: `${A}639b70bf0b950978a9666bb5_DECA_BLTDM_2017_District_Event.pdf` },
  { year: 2024, label: "Association Event", level: "state", about: "A grocery chain", pdf: `${B}66994d9bde6ede20c7ba24d1_DECA_BLTDM_2024_Association_Event_1.pdf` },
  { year: 2024, label: "ICDC Preliminary", level: "icdc", about: "A fitness chain", pdf: `${B}66994da028184e6565289b02_DECA_BLTDM_2024_ICDC_Preliminary.pdf` },
  { year: 2021, label: "ICDC Preliminary", level: "icdc", about: "A charity project", pdf: "https://assets-global.website-files.com/614e10e1200f163424ddb67c/616385cc4921541a37c58e6c_DECA_BLTDM_2021_ICDC_Preliminary.pdf" },
];

/** Verdict's own practice cases, shelved by how hard they play. */
export const PRACTICE_SHELF: Record<ShelfLevel, string[]> = {
  district: ["corner-slice", "happy-tails", "brightline-print", "maple-street-books"],
  state: ["northline-outfitters", "clearpath-bank", "freshcart", "summit-appliances"],
  icdc: ["lumina-cosmetics", "atlas-freight", "verity-wearables", "kestrel-air"],
};

export const SHELVES: { level: ShelfLevel; name: string; color: string; spines: string[]; what: string; tips: string[] }[] = [
  {
    level: "icdc",
    name: "ICDC",
    color: "#f5a9b8",
    spines: ["#f5a9b8", "#ec8fa3", "#f7c2cd"],
    what: "About 200 teams per event, ranked inside sections. Roughly two per section reach finals and present a new case to one expert judge. Only the exam carries over.",
    tips: ["Covering the five indicators is the floor. Being the most specific team in the room is the edge.", "Name the strongest opposing value in the ethics question, then answer it.", "The exam leans hard on Operations and Strategic Management."],
  },
  {
    level: "state",
    name: "State",
    color: "#a6dcc8",
    spines: ["#a6dcc8", "#86ccb3", "#c3e8da"],
    what: "Nobody announces the case area. About two per section make finals on a fresh case with the role-play score reset. Only the top five or six go to ICDC.",
    tips: ["Be ready for any BMA area, not just the one district announced.", "You need two strong cases in one day, so practise back to back.", "A strong exam cushions you when finals scores bunch up."],
  },
  {
    level: "district",
    name: "District",
    color: "#f7d774",
    spines: ["#f7d774", "#f2c64b", "#f9e39c"],
    what: "One volunteer judge scores each indicator in turn. DECA announces the instructional area ahead of time. Coverage and a clean 15 minutes win the room.",
    tips: ["Say each indicator out loud so the judge can tick it.", "Both partners study: the exam score is your two scores averaged.", "Plan who answers which judge question before you walk in."],
  },
];
