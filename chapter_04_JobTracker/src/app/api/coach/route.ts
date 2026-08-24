import { NextResponse } from "next/server";
import { coachReply } from "@/lib/ai/service";
import { coachSchema } from "@/lib/validators";
import { getSkills } from "@/lib/repositories/skills";
import { getApplications } from "@/lib/repositories/applications";
import { STAGE_LABELS } from "@/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = coachSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // Sanitized context — summaries only, never raw freeform notes
    const skills = await getSkills();
    const apps = await getApplications();

    const skillsSummary = skills
      .map((s) => `${s.name} (${s.level}/5)`)
      .join(", ");

    const stageCounts = new Map<string, number>();
    for (const app of apps) {
      stageCounts.set(app.stage, (stageCounts.get(app.stage) ?? 0) + 1);
    }
    const appsSummary = [...stageCounts.entries()]
      .map(([stage, count]) => `${STAGE_LABELS[stage as keyof typeof STAGE_LABELS]}: ${count}`)
      .join(", ");

    const reply = await coachReply(parsed.data.message, {
      skills: skillsSummary || "No skills yet",
      applicationSummary: appsSummary || "No applications yet",
    });

    return NextResponse.json({ reply });
  } catch (e) {
    console.error("POST /api/coach failed", e);
    const message = e instanceof Error ? e.message : "Coach request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
