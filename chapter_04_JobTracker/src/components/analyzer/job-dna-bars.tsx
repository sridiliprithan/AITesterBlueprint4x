"use client";

import { CATEGORY_LABELS } from "@/types";
import type { JobExtraction } from "@/types";

/**
 * Job DNA — visual bars showing where a job's demand sits across the 8 skill categories.
 */
export function JobDnaBars({ extraction }: { extraction: JobExtraction }) {
  const dna = buildDna(extraction);
  const max = Math.max(...dna.map((d) => d.count), 1);

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Job DNA</h3>
        <span className="text-xs text-muted-foreground">Demand per category</span>
      </div>
      <div className="space-y-2.5">
        {dna.map((d) => (
          <div key={d.category} className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-xs text-muted-foreground">
              {CATEGORY_LABELS[d.category as keyof typeof CATEGORY_LABELS] ?? d.category}
            </span>
            <div className="h-4 flex-1 overflow-hidden rounded-sm bg-muted">
              <div
                className="h-full rounded-sm bg-gradient-to-r from-primary to-violet-500"
                style={{ width: `${(d.count / max) * 100}%` }}
              />
            </div>
            <span className="w-6 text-right text-xs tabular-nums text-muted-foreground">{d.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function buildDna(extraction: JobExtraction): Array<{ category: string; count: number }> {
  const map = new Map<string, number>();
  const add = (cat: string) => map.set(cat, (map.get(cat) ?? 0) + 1);

  for (const s of extraction.requiredSkills) add(categorizeSkill(s));
  for (const s of extraction.preferredSkills) add(categorizeSkill(s));
  for (const t of extraction.testingTools) add(categorizeSkill(t));
  for (const l of extraction.programmingLanguages) add(categorizeSkill(l));
  for (const c of extraction.cloudDevOps) add(categorizeSkill(c));

  const order = ["Automation", "API", "Programming", "DevOps", "Cloud", "Testing", "Performance", "Database"];
  return order.map((category) => ({ category, count: map.get(category) ?? 0 }));
}

function categorizeSkill(skill: string): string {
  const s = skill.toLowerCase();
  if (/(selenium|playwright|cypress|appium|testng|junit)/.test(s)) return "Automation";
  if (/(postman|rest|soap|graphql|api)/.test(s)) return "API";
  if (/(java|python|javascript|typescript|golang|c#|ruby|php)/.test(s)) return "Programming";
  if (/(docker|kubernetes|jenkins|github actions|ci\/cd|terraform|ansible)/.test(s)) return "DevOps";
  if (/(aws|azure|gcp|cloud)/.test(s)) return "Cloud";
  if (/(jmeter|k6|loadrunner|performance|load testing)/.test(s)) return "Performance";
  if (/(sql|mysql|postgres|database)/.test(s)) return "Database";
  return "Testing";
}
