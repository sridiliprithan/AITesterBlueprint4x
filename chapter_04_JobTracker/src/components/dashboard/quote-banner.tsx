"use client";

import { useMemo } from "react";
import { Quote } from "lucide-react";
import { getQuote } from "@/lib/quotes";

export function QuoteBanner() {
  const { greeting, quote } = useMemo(() => {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const quote = getQuote("dashboard", hour);
    return { greeting, quote };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-primary/10 via-transparent to-violet-500/10 p-6">
      <Quote className="absolute right-6 top-6 h-8 w-8 text-primary/20" />
      <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
        {greeting}, Dipsika <span className="align-middle text-lg">👋</span>
      </h2>
      <p className="mt-2 max-w-xl text-sm italic text-muted-foreground">
        &ldquo;{quote}&rdquo;
      </p>
      <p className="mt-3 text-xs text-muted-foreground">Here&apos;s your QA career snapshot.</p>
    </div>
  );
}
