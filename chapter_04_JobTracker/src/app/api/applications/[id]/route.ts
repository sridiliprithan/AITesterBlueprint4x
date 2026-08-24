import { NextResponse } from "next/server";
import {
  getApplicationById,
  updateApplication,
  deleteApplication,
} from "@/lib/repositories/applications";
import { updateApplicationSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  try {
    const application = await getApplicationById(id);
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }
    return NextResponse.json(application);
  } catch (e) {
    console.error("GET application failed", e);
    return NextResponse.json({ error: "Failed to load application" }, { status: 500 });
  }
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const parsed = updateApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }
    const application = await updateApplication(id, parsed.data);
    return NextResponse.json(application);
  } catch (e) {
    console.error("PATCH application failed", e);
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  try {
    await deleteApplication(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE application failed", e);
    return NextResponse.json({ error: "Failed to delete application" }, { status: 500 });
  }
}
