"use client";

import Link from "next/link";
import { AlertTriangle, Mic, Search, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import type { ApplicationWithRelations } from "@/lib/repositories/applications";

type ActionItem = {
  icon: React.ReactNode;
  text: string;
  href: string;
  kind: "warning" | "info" | "primary" | "learning";
};

const KIND_CLASSES = {
  warning: "text-warning",
  info: "text-info",
  primary: "text-primary",
  learning: "text-success",
};

export function ActionCenter({ applications }: { applications: ApplicationWithRelations[] }) {
  const actions: ActionItem[] = [];

  // Follow up with the most recently updated INTERVIEW/APPLIED app
  const followUp = applications.find((a) => a.stage === "INTERVIEW" || a.stage === "SCREENING");
  if (followUp) {
    actions.push({
      icon: <AlertTriangle className="h-4 w-4" />,
      text: `Follow up with ${followUp.company?.name ?? "your contact"} (${followUp.role})`,
      href: `/applications/${followUp.id}`,
      kind: "warning",
    });
  }

  // Interview tomorrow hint
  const interview = applications.find((a) => a.stage === "INTERVIEW");
  if (interview) {
    actions.push({
      icon: <Mic className="h-4 w-4" />,
      text: `Interview soon — ${interview.company?.name ?? "the company"} · prepare now`,
      href: `/applications/${interview.id}`,
      kind: "info",
    });
  }

  actions.push({
    icon: <Search className="h-4 w-4" />,
    text: "Analyze a new job description",
    href: "/job-analyzer",
    kind: "primary",
  });

  actions.push({
    icon: <BookOpen className="h-4 w-4" />,
    text: "Docker skill gap detected — start a learning plan",
    href: "/skills",
    kind: "learning",
  });

  return (
    <div className="space-y-2">
      {actions.map((action, i) => (
        <motion.div
          key={action.text}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 + i * 0.07 }}
        >
          <Link
            href={action.href}
            className="group flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm transition-colors hover:border-primary/40 hover:bg-accent/40"
          >
            <span className={KIND_CLASSES[action.kind]}>{action.icon}</span>
            <span className="flex-1">{action.text}</span>
            <span className="text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">→</span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
