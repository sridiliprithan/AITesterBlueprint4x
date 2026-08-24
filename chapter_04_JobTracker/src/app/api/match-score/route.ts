import { NextResponse } from "next/server";
import { computeMatch } from "@/lib/match";
import { getSkills } from "@/lib/repositories/skills";
import { matchScoreSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = matchScoreSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "requiredSkills is required" }, { status: 400 });
    }

    const skills = await getSkills();
    const result = computeMatch(
      skills.map((s) => ({ name: s.name, level: s.level, category: s.category })),
      parsed.data.requiredSkills
    );
    return NextResponse.json(result);
  } catch (e) {
    console.error("POST /api/match-score failed", e);
    return NextResponse.json({ error: "Match computation failed" }, { status: 500 });
  }
}
