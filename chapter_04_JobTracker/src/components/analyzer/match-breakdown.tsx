"use client";

import { motion } from "framer-motion";
import { Check, Minus, X } from "lucide-react";
import type { MatchResult } from "@/types";

export function MatchBreakdown({ match }: { match: MatchResult }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center gap-3">
        <div className="text-4xl font-semibold tabular-nums text-primary">{match.total}%</div>
        <div className="text-sm text-muted-foreground">
          Match
          <div className="text-xs">vs your skill profile</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
        {match.breakdown
          .filter((b) => b.score > 0)
          .map((b) => (
            <div key={b.category} className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{b.category}</span>
              <span className="font-medium tabular-nums">{b.score}%</span>
            </div>
          ))}
      </div>

      <div className="mt-4 space-y-2 border-t pt-4">
        {match.strong.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-success" />
            {match.strong.map((s) => (
              <SkillChip key={s} text={s} tone="strong" />
            ))}
          </div>
        ) : null}
        {match.partial.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <Minus className="h-3.5 w-3.5 text-warning" />
            {match.partial.map((s) => (
              <SkillChip key={s} text={s} tone="partial" />
            ))}
          </div>
        ) : null}
        {match.missing.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <X className="h-3.5 w-3.5 text-destructive" />
            {match.missing.map((s) => (
              <SkillChip key={s} text={s} tone="missing" />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SkillChip({ text, tone }: { text: string; tone: "strong" | "partial" | "missing" }) {
  const styles = {
    strong: "border-success/30 bg-success/10 text-success",
    partial: "border-warning/30 bg-warning/10 text-warning",
    missing: "border-destructive/30 bg-destructive/10 text-destructive",
  };
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${styles[tone]}`}
    >
      {text}
    </motion.span>
  );
}
