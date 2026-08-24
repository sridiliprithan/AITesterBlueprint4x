import type { MatchResult } from "@/types";
import type { SkillCategory } from "@prisma/client";

type SkillRef = { name: string; level: number; category: string };

const CATEGORY_WEIGHTS: Record<string, number> = {
  Testing: 1.0,
  Automation: 1.4,
  API: 1.3,
  Programming: 1.3,
  Database: 1.1,
  Performance: 0.9,
  DevOps: 0.8,
  Cloud: 0.7,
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

/**
 * Deterministic match engine — no AI.
 * Compares the user's skill profile against a job's required skills and returns
 * a weighted 0-100 match with a per-category breakdown and strong/partial/missing lists.
 *
 * Per category: coverage = matched skills / required skills in that category.
 * Total = weighted average of category coverage (weights in CATEGORY_WEIGHTS).
 * strong = owned at level ≥3, partial = owned at level 1-2, missing = absent.
 */
export function computeMatch(userSkills: SkillRef[], requiredSkills: string[]): MatchResult {
  const owned = new Map(userSkills.map((s) => [s.name.toLowerCase(), s]));
  const required = [...new Set(requiredSkills.map((s) => s.trim()).filter(Boolean))];

  const strong: string[] = [];
  const partial: string[] = [];
  const missing: string[] = [];

  // Count required skills per category
  const requiredByCategory = new Map<string, number>();
  for (const skill of required) {
    const match = owned.get(skill.toLowerCase());
    if (!match) {
      missing.push(skill);
      continue;
    }
    const category = match.category;
    requiredByCategory.set(category, (requiredByCategory.get(category) ?? 0) + 1);
    if (match.level >= 3) strong.push(skill);
    else partial.push(skill);
  }

  // Compute coverage per category: (matched at any level / required) * 100
  const breakdown = CATEGORY_ORDER.map((category) => {
    const requiredCount = requiredByCategory.get(category) ?? 0;
    if (requiredCount === 0) return { category, score: 0 };
    const matchedCount = required.filter((r) => {
      const match = owned.get(r.toLowerCase());
      return match?.category === category;
    }).length;
    return { category, score: Math.round((matchedCount / requiredCount) * 100) };
  }).filter((b) => b.score > 0);

  const totalWeighted = breakdown.reduce((sum, b) => sum + b.score * (CATEGORY_WEIGHTS[b.category] ?? 1), 0);
  const totalWeight = breakdown.reduce((sum, b) => sum + (CATEGORY_WEIGHTS[b.category] ?? 1), 0);
  const total = totalWeight === 0 ? 0 : Math.round(totalWeighted / totalWeight);

  return { total, breakdown, strong, partial, missing };
}
