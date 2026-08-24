"use client";

import { motion } from "framer-motion";
import { useCountUp } from "@/hooks/use-count-up";
import { CATEGORY_LABELS } from "@/types";
import { Progress } from "@/components/ui/progress";

type ReadinessGaugeProps = {
  score: number;
  breakdown: Array<{ category: keyof typeof CATEGORY_LABELS; score: number }>;
  why: string;
};

export function ReadinessGauge({ score, breakdown, why }: ReadinessGaugeProps) {
  const count = useCountUp(score, 1400);

  // progress-style ring approximation using stroke dash
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (count / 100) * circumference;

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="var(--muted)" strokeWidth="10" />
          <motion.circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-semibold tabular-nums">{count}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        <div>
          <h3 className="font-medium">Why {Math.round(score)}?</h3>
          <p className="mt-1 text-sm text-muted-foreground">{why}</p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {breakdown.map((b) => (
            <div key={b.category} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{CATEGORY_LABELS[b.category]}</span>
                <span className="font-medium tabular-nums">{b.score}</span>
              </div>
              <Progress value={b.score} className="h-1.5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
