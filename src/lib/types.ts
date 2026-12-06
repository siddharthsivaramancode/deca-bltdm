// Core data model for Verdict (BLTDM practice app).

export type PiLevel = "PQ" | "CS" | "SP"; // prerequisite, career-sustaining, specialist
export type Tier = 1 | 2; // 1 = Business Administration Core, 2 = BMA cluster

export interface PerformanceIndicator {
  code: string; // e.g. "BL:002"
  title: string;
  area: InstructionalAreaId;
  level: PiLevel;
  tier: Tier;
}

export type InstructionalAreaId =
  | "BL" // Business Law
  | "EI" // Emotional Intelligence (incl. ethics)
  | "EC" // Economics
  | "OP" // Operations
  | "SM" // Strategic Management
  | "CO" // Communications
  | "FI" // Financial Analysis
  | "NF" // Information Management
  | "KM" // Knowledge Management
  | "PJ" // Project Management
  | "PD" // Professional Development
  | "OT"; // other small areas

export type ExamLevel = "district" | "association" | "icdc";

export interface Question {
  id: string;
  piCode: string;
  stem: string;
  choices: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string; // explains the rule, kindly
  source?: { label: string; url: string }; // public-domain grounding
  status: "draft" | "verified";
}

export interface ReviewState {
  // FSRS-style card state per question per user
  questionId: string;
  due: string; // ISO date
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
}

export interface PastCase {
  year: number;
  level: "district" | "association" | "icdc-prelim" | "sample";
  title: string;
  instructionalArea: string;
  url: string; // always link to DECA, never rehost
}

export interface RubricItem {
  id: string;
  group: "pi" | "solution" | "competency" | "overall";
  label: string;
  max: number;
}
