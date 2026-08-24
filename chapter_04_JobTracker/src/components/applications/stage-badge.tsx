import { Badge } from "@/components/ui/badge";
import { STAGE_LABELS } from "@/types";
import type { ApplicationStage } from "@prisma/client";
import { cn } from "@/lib/utils";

const STAGE_STYLES: Record<ApplicationStage, string> = {
  WISHLIST: "bg-muted text-muted-foreground",
  APPLIED: "bg-info/15 text-info",
  SCREENING: "bg-primary/15 text-primary",
  INTERVIEW: "bg-violet-500/15 text-violet-400",
  OFFER: "bg-success/15 text-success",
  ACCEPTED: "bg-success/25 text-success",
  REJECTED: "bg-destructive/15 text-destructive",
  WITHDRAWN: "bg-muted text-muted-foreground line-through",
};

export function StageBadge({ stage, className }: { stage: ApplicationStage; className?: string }) {
  return (
    <Badge variant="outline" className={cn("border-transparent", STAGE_STYLES[stage], className)}>
      {STAGE_LABELS[stage]}
    </Badge>
  );
}
