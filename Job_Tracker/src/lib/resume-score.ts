import { SKILL_GROUPS } from "@/lib/constants";

export type ResumeSkillHit = {
  skill: string;
  group: string;
};

export type ResumeScoreResult = {
  score: number;
  hits: ResumeSkillHit[];
  byGroup: Array<{ group: string; covered: number; total: number; pct: number }>;
  missingGroups: string[];
  suggestions: string[];
  wordCount: number;
  hasContact: boolean;
  hasSummary: boolean;
};

// Common QA keywords checked across the resume text
const EXTRA_TERMS = [
  "test case", "test plan", "defect", "bug", "STLC", "SDLC", "agile", "scrum", "regression",
  "functional testing", "automation", "framework", "CI/CD", "test strategy", "quality assurance",
];

export function scoreResume(text: string): ResumeScoreResult {
  const lower = text.toLowerCase();
  const hits: ResumeSkillHit[] = [];

  for (const [group, skills] of Object.entries(SKILL_GROUPS)) {
    for (const skill of skills) {
      if (lower.includes(skill.toLowerCase())) {
        hits.push({ skill, group });
      }
    }
  }

  const byGroup = Object.entries(SKILL_GROUPS).map(([group, skills]) => {
    const covered = skills.filter((s) => lower.includes(s.toLowerCase())).length;
    return { group, covered, total: skills.length, pct: Math.round((covered / skills.length) * 100) };
  });

  const missingGroups = byGroup.filter((g) => g.covered === 0).map((g) => g.group);

  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const hasContact = /@|linkedin\.com|github\.com|\+\d[\d\s-]{8,}/.test(text);
  const hasSummary = /(summary|objective|profile|about me)/i.test(text);

  // Scoring: 60% skills coverage, 20% QA keywords, 10% contact info, 10% summary
  const skillScore = Math.min(60, (hits.length / 18) * 60);
  const keywordHits = EXTRA_TERMS.filter((t) => lower.includes(t)).length;
  const keywordScore = Math.min(20, (keywordHits / EXTRA_TERMS.length) * 20);
  const contactScore = hasContact ? 10 : 0;
  const summaryScore = hasSummary ? 10 : 0;
  const lengthPenalty = words < 150 ? -8 : words > 1500 ? -5 : 0;
  const score = Math.max(0, Math.min(100, Math.round(skillScore + keywordScore + contactScore + summaryScore + lengthPenalty)));

  const suggestions: string[] = [];
  if (!hasContact) suggestions.push("Add contact details: email, phone, LinkedIn, GitHub.");
  if (!hasSummary) suggestions.push("Add a 2–3 line professional summary at the top.");
  if (words < 150) suggestions.push("Resume looks thin (~" + words + " words) — expand with measurable achievements.");
  if (words > 1500) suggestions.push("Resume is long (~" + words + " words) — tighten to 1–2 pages.");
  if (missingGroups.length > 0) {
    suggestions.push("No keywords detected from: " + missingGroups.join(", ") + ". QA recruiters search for these — add relevant ones you actually know.");
  }
  const weakGroups = byGroup.filter((g) => g.covered > 0 && g.pct < 40);
  if (weakGroups.length > 0) {
    suggestions.push("Strengthen " + weakGroups.map((g) => g.group).join(", ") + " mentions — list tools with context, not just names.");
  }
  if (suggestions.length === 0) suggestions.push("Strong resume — keep quantifying outcomes (bug escape rate, coverage %, time saved).");

  return { score, hits, byGroup, missingGroups, suggestions, wordCount: words, hasContact, hasSummary };
}
