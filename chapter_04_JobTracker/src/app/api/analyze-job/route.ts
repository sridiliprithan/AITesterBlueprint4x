import { NextResponse } from "next/server";
import { extractJob } from "@/lib/ai/service";
import { analyzeJobSchema } from "@/lib/validators";
import { getFirstUserId } from "@/lib/repositories/user";
import { createSavedJob, getSavedJobs } from "@/lib/repositories/saved-jobs";
import { computeMatch } from "@/lib/match";
import { getSkills } from "@/lib/repositories/skills";
import { jobExtractionSchema } from "@/lib/ai/schemas";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = analyzeJobSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    // 1. AI extracts structured data (never touches the DB)
    const extraction = await extractJob(parsed.data.jd);

    // 2. Defensive re-validation before anything is persisted
    const validated = jobExtractionSchema.safeParse(extraction);
    if (!validated.success) {
      return NextResponse.json({ error: "AI returned an unexpected structure" }, { status: 502 });
    }

    // 3. Deterministic match score against the user's profile
    const skills = await getSkills();
    const match = computeMatch(
      skills.map((s) => ({ name: s.name, level: s.level, category: s.category })),
      validated.data.requiredSkills
    );

    // 4. Persist via the repository layer
    const userId = await getFirstUserId();
    if (!userId) {
      return NextResponse.json({ error: "No user found — run the seed first" }, { status: 500 });
    }

    const savedJob = await createSavedJob({
      company: validated.data.company || "Unknown company",
      role: validated.data.role || "Unknown role",
      url: body.url,
      jd: parsed.data.jd,
      extracted: validated.data,
      matchScore: match.total,
      userId,
    });

    return NextResponse.json(
      { savedJob, extraction: validated.data, match },
      { status: 201 }
    );
  } catch (e) {
    console.error("POST /api/analyze-job failed", e);
    const message = e instanceof Error ? e.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const savedJobs = await getSavedJobs();
    return NextResponse.json(savedJobs);
  } catch (e) {
    console.error("GET /api/analyze-job failed", e);
    return NextResponse.json({ error: "Failed to load saved jobs" }, { status: 500 });
  }
}
