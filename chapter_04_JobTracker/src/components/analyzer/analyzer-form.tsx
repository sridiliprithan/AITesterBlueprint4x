"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bot, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ExtractionCard } from "@/components/analyzer/extraction-card";
import { MatchBreakdown } from "@/components/analyzer/match-breakdown";
import { JobDnaBars } from "@/components/analyzer/job-dna-bars";
import type { JobExtraction, MatchResult } from "@/types";

type AnalyzeResponse = {
  savedJob: { id: string };
  extraction: JobExtraction;
  match: MatchResult;
};

const SAMPLE_JD = `We are looking for a QA Automation Engineer to join our Bangalore team. You will design and maintain automated test suites with Selenium and Playwright, integrate tests into CI/CD pipelines with Jenkins, and collaborate with developers on API testing using REST Assured. Requirements: 5+ years of QA experience, strong Java or Python, SQL proficiency, familiarity with Docker. Preferred: Kubernetes, AWS, JMeter.`;

export function AnalyzerForm() {
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function analyze() {
    if (jd.trim().length < 20) {
      toast.error("Paste a real job description first");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Analysis failed");
      setResult(data);
      toast.success("Job analyzed — match computed");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Textarea
            rows={14}
            placeholder="Paste a job description here…"
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            className="resize-none font-mono text-xs leading-relaxed"
          />
          <div className="flex items-center gap-2">
            <Button onClick={analyze} disabled={loading || jd.trim().length < 20}>
              {loading ? <Loader2 className="animate-spin" /> : <Bot />}
              {loading ? "Analyzing…" : "Analyze job"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setJd(SAMPLE_JD)}>
              Use sample JD
            </Button>
          </div>
          <Alert className="border-info/30 bg-info/5">
            <AlertDescription className="text-xs text-muted-foreground">
              AI extracts the role, skills, tools and requirements, then the match engine scores it
              against your skill profile. Nothing is written to your applications — results are saved
              under Saved Jobs.
            </AlertDescription>
          </Alert>
        </div>

        <div className="space-y-4">
          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          {loading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Reading the JD…</p>
            </div>
          ) : result ? (
            <>
              <MatchBreakdown match={result.match} />
              <JobDnaBars extraction={result.extraction} />
            </>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center">
              <Bot className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Analysis results will appear here.</p>
            </div>
          )}
        </div>
      </div>

      {result ? <ExtractionCard extraction={result.extraction} /> : null}
    </div>
  );
}
