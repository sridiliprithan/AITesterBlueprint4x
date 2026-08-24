"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bot, FileText, Mail, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { ApplicationWithRelations } from "@/lib/repositories/applications";

export function AiActions({ application }: { application: ApplicationWithRelations }) {
  const [loading, setLoading] = useState<"followup" | "prepare" | null>(null);
  const [result, setResult] = useState<string | null>(null);

  async function run(kind: "followup" | "prepare") {
    setLoading(kind);
    setResult(null);
    const message =
      kind === "followup"
        ? `Generate a follow-up email for my application to ${application.company.name} for the ${application.role} role. Include a subject line.`
        : `Prepare me for an interview at ${application.company.name} for the ${application.role} role. Give me likely technical, automation, API, SQL, scenario, and behavioral questions with brief answer guidance.`;

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "AI request failed");
      setResult(data.reply);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "AI request failed");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-2">
        <Button
          variant="outline"
          className="justify-start"
          onClick={() => run("followup")}
          disabled={loading !== null}
        >
          {loading === "followup" ? <Loader2 className="animate-spin" /> : <Mail />}
          Generate follow-up
        </Button>
        <Button
          variant="outline"
          className="justify-start"
          onClick={() => run("prepare")}
          disabled={loading !== null}
        >
          {loading === "prepare" ? <Loader2 className="animate-spin" /> : <FileText />}
          Prepare interview
        </Button>
      </div>

      {result ? (
        <div className="rounded-lg border bg-muted/30 p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Bot className="h-3.5 w-3.5" /> AI response
          </div>
          <ScrollArea className="max-h-80">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{result}</pre>
          </ScrollArea>
        </div>
      ) : null}

      <Alert className="border-info/30 bg-info/5">
        <AlertDescription className="text-xs text-muted-foreground">
          Uses the AI provider configured in Settings. In mock mode, responses are canned examples.
        </AlertDescription>
      </Alert>
    </div>
  );
}
