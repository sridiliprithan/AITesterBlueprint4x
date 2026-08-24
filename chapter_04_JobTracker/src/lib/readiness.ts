import type { ReadinessResult } from "@/types";
import type { SkillCategory } from "@prisma/client";

type SkillRef = { name: string; level: number; category: SkillCategory; years?: number };

// Weights mirror the blueprint's readiness breakdown emphasis.
const WEIGHTS: Record<SkillCategory, number> = {
  Testing: 1.1,
  Automation: 1.3,
  API: 1.2,
  Programming: 1.2,
  Database: 1.0,
  Performance: 0.8,
  DevOps: 0.7,
  Cloud: 0.6,
};

const CATEGORY_ORDER: SkillCategory[] = [
  "Testing",
  "Automation",
  "API",
  "Programming",
  "Database",
  "Performance",
  "DevOps",
  "Cloud",
];

const STRONG_CATEGORY_LABELS: Record<SkillCategory, string> = {
  Testing: "Manual testing",
  Automation: "Automation",
  API: "API testing",
  Programming: "Programming",
  Database: "SQL/database skills",
  Performance: "Performance testing",
  DevOps: "DevOps",
  Cloud: "Cloud",
};

/**
 * Deterministic readiness engine — no AI.
 * Blends the user's skill levels across categories into a 0-100 readiness score
 * and generates an explanation ("Why N?") from the weakest categories.
 */
export function computeReadiness(userSkills: SkillRef[]): ReadinessResult {
  const byCategory = new Map<SkillCategory, SkillRef[]>();
  for (const s of userSkills) {
    const list = byCategory.get(s.category) ?? [];
    list.push(s);
    byCategory.set(s.category, list);
  }

  const breakdown = CATEGORY_ORDER.map((category) => {
    const skills = byCategory.get(category) ?? [];
    if (skills.length === 0) return { category, score: 0 };
    // average of (level/5) capped at 100, with slight credit for years
    const avgLevel = skills.reduce((sum, s) => sum + s.level, 0) / skills.length;
    const avgYears = skills.reduce((sum, s) => sum + (s.years ?? 0), 0) / skills.length;
    const score = Math.min(100, Math.round((avgLevel / 5) * 85 + Math.min(avgYears, 8) * 2));
    return { category, score };
  });

  const totalWeight = CATEGORY_ORDER.reduce((sum, c) => sum + WEIGHTS[c], 0);
  const score = Math.round(
    breakdown.reduce((sum, b) => sum + b.score * WEIGHTS[b.category], 0) / totalWeight
  );

  const sorted = [...breakdown].sort((a, b) => a.score - b.score);
  const weaknesses = sorted.slice(0, 2).filter((b) => b.score < 70).map((b) => STRONG_CATEGORY_LABELS[b.category]);
  const strengths = sorted.slice(-2).filter((b) => b.score >= 70).map((b) => STRONG_CATEGORY_LABELS[b.category]);

  let why: string;
  if (score >= 85) {
    why = `Your ${strengths.join(" and ")} are excellent — you're a strong candidate for senior SDET roles. Keep reinforcing your weakest areas to stay ahead.`;
  } else if (weaknesses.length > 0) {
    why = `Your ${strengths.join(" and ")} are strong, but ${weaknesses.join(" and ")} are limiting your match with senior SDET roles.`;
  } else {
    why = "Your profile is balanced, but there's room to raise the ceiling with more advanced automation and infrastructure skills.";
  }

  return { score, breakdown, why, strengths, weaknesses };
}
