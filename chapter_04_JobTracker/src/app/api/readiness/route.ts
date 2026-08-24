import { NextResponse } from "next/server";
import { computeReadiness } from "@/lib/readiness";
import { getSkills } from "@/lib/repositories/skills";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const skills = await getSkills();
    const result = computeReadiness(
      skills.map((s) => ({ name: s.name, level: s.level, category: s.category, years: s.years }))
    );
    return NextResponse.json(result);
  } catch (e) {
    console.error("GET /api/readiness failed", e);
    return NextResponse.json({ error: "Readiness computation failed" }, { status: 500 });
  }
}
