"use client";

import { Funnel, FunnelChart, LabelList, ResponsiveContainer } from "recharts";
import { STAGE_LABELS } from "@/types";
import type { ApplicationStage } from "@prisma/client";

export function ApplicationFunnel({
  counts,
}: {
  counts: Partial<Record<ApplicationStage, number>>;
}) {
  // Funnel order: Wishlist → Applied → Screening → Interview → Offer → Accepted
  const funnelStages: ApplicationStage[] = ["WISHLIST", "APPLIED", "SCREENING", "INTERVIEW", "OFFER", "ACCEPTED"];
  const data = funnelStages.map((stage) => ({
    name: STAGE_LABELS[stage],
    value: counts[stage] ?? 0,
  }));

  if (data.every((d) => d.value === 0)) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No applications yet — add one to see your funnel.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <FunnelChart>
          <Funnel
            data={data}
            dataKey="value"
            nameKey="name"
            isAnimationActive
            label={{ position: "right", fill: "var(--foreground)", fontSize: 12 }}
          >
            <LabelList position="right" dataKey="name" fill="var(--muted-foreground)" stroke="none" fontSize={12} />
          </Funnel>
        </FunnelChart>
      </ResponsiveContainer>
    </div>
  );
}
