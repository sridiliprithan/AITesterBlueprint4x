import { NextResponse } from "next/server";
import { updateApplicationStage } from "@/lib/repositories/applications";
import { updateStageSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const parsed = updateStageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid stage" }, { status: 400 });
    }
    const application = await updateApplicationStage(id, parsed.data.stage);
    return NextResponse.json(application);
  } catch (e) {
    console.error("PATCH stage failed", e);
    return NextResponse.json({ error: "Failed to update stage" }, { status: 500 });
  }
}
