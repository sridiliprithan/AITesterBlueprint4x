"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Briefcase, Mic, BadgeCheck, Target } from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";
import { cn } from "@/lib/utils";

type KpiCardProps = {
  label: string;
  value: number;
  icon: "briefcase" | "mic" | "badge" | "target";
  href: string;
  hint?: string;
  accent?: "primary" | "success" | "warning" | "info";
};

const ICONS = {
  briefcase: Briefcase,
  mic: Mic,
  badge: BadgeCheck,
  target: Target,
};

const ACCENTS = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  info: "text-info",
};

export function KpiCard({ label, value, icon, href, hint, accent = "primary" }: KpiCardProps) {
  const count = useCountUp(value);
  const Icon = ICONS[icon];

  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
      <Link
        href={href}
        className="group flex flex-col gap-3 rounded-xl border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-accent/40"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          <Icon className={cn("h-5 w-5", ACCENTS[accent])} />
        </div>
        <div className="text-3xl font-semibold tabular-nums tracking-tight">{count}</div>
        {hint ? <div className="text-xs text-muted-foreground">{hint}</div> : null}
      </Link>
    </motion.div>
  );
}
