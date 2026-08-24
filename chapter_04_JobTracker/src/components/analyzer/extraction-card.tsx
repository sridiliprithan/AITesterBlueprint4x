"use client";

import { motion } from "framer-motion";
import type { JobExtraction } from "@/types";

const CATEGORIES: Array<{ key: ArrayKey; label: string }> = [
  { key: "requiredSkills", label: "Required skills" },
  { key: "preferredSkills", label: "Preferred skills" },
  { key: "responsibilities", label: "Responsibilities" },
  { key: "testingTools", label: "Testing tools" },
  { key: "programmingLanguages", label: "Programming languages" },
  { key: "cloudDevOps", label: "Cloud / DevOps" },
];

type ArrayKey =
  | "requiredSkills"
  | "preferredSkills"
  | "responsibilities"
  | "testingTools"
  | "programmingLanguages"
  | "cloudDevOps";

export function ExtractionCard({ extraction }: { extraction: JobExtraction }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b pb-4">
        <div>
          <div className="text-lg font-semibold">{extraction.role || "—"}</div>
          <div className="text-sm text-muted-foreground">{extraction.company || "—"}</div>
        </div>
        <div className="text-sm text-muted-foreground">
          📍 {extraction.location || "—"}
        </div>
        <div className="text-sm text-muted-foreground">
          🎓 {extraction.experience || "—"}
        </div>
        <div className="text-sm text-muted-foreground">
          💰 {extraction.salary || "—"}
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {CATEGORIES.map((cat) => {
          const items = extraction[cat.key];
          return (
            <div key={cat.key}>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {cat.label}
              </div>
              {items.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {items.map((item, i) => (
                    <motion.span
                      key={item}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs"
                    >
                      {item}
                    </motion.span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
