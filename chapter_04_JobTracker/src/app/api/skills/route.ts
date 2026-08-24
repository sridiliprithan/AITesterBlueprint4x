import { NextResponse } from "next/server";
import { getSkills, upsertSkill, deleteSkill } from "@/lib/repositories/skills";
import { getFirstUserId } from "@/lib/repositories/user";
import { upsertSkillSchema, deleteSkillSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const skills = await getSkills();
    return NextResponse.json(skills);
  } catch (e) {
    console.error("GET /api/skills failed", e);
    return NextResponse.json({ error: "Failed to load skills" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = upsertSkillSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid skill data" }, { status: 400 });
    }
    const userId = await getFirstUserId();
    if (!userId) {
      return NextResponse.json({ error: "No user found — run the seed first" }, { status: 500 });
    }
    const skill = await upsertSkill(userId, parsed.data);
    return NextResponse.json(skill, { status: 201 });
  } catch (e) {
    console.error("POST /api/skills failed", e);
    return NextResponse.json({ error: "Failed to save skill" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const parsed = deleteSkillSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid skill name" }, { status: 400 });
    }
    const userId = await getFirstUserId();
    if (!userId) {
      return NextResponse.json({ error: "No user found" }, { status: 500 });
    }
    await deleteSkill(userId, parsed.data.name);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/skills failed", e);
    return NextResponse.json({ error: "Failed to delete skill" }, { status: 500 });
  }
}
