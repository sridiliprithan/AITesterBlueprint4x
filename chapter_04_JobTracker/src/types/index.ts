import type { ApplicationStage, ContactType, SkillCategory } from "@prisma/client";

export const STAGES: ApplicationStage[] = [
  "WISHLIST",
  "APPLIED",
  "SCREENING",
  "INTERVIEW",
  "OFFER",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
];

export const STAGE_LABELS: Record<ApplicationStage, string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  SCREENING: "Screening",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

export const CONTACT_LABELS: Record<ContactType, string> = {
  RECRUITER: "Recruiter",
  HIRING_MANAGER: "Hiring Manager",
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  "Testing",
  "Automation",
  "API",
  "Programming",
  "Database",
  "Performance",
  "DevOps",
  "Cloud",
];

export const CATEGORY_LABELS: Record<SkillCategory, string> = {
  Testing: "Testing",
  Automation: "Automation",
  API: "API Testing",
  Programming: "Programming",
  Database: "Database",
  Performance: "Performance",
  DevOps: "DevOps",
  Cloud: "Cloud",
};

export type MatchBreakdown = {
  category: string;
  score: number;
};

export type MatchResult = {
  total: number;
  breakdown: MatchBreakdown[];
  strong: string[];
  partial: string[];
  missing: string[];
};

export type JobExtraction = {
  role: string;
  company: string;
  experience: string;
  location: string;
  salary: string;
  requiredSkills: string[];
  preferredSkills: string[];
  responsibilities: string[];
  testingTools: string[];
  programmingLanguages: string[];
  cloudDevOps: string[];
};

export type CategoryBreakdown = {
  category: SkillCategory;
  score: number; // 0-100
};

export type ReadinessResult = {
  score: number;
  breakdown: CategoryBreakdown[];
  why: string;
  strengths: string[];
  weaknesses: string[];
};
