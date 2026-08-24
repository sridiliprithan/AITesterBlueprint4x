import { NextResponse } from "next/server";
import { addTimelineEvent } from "@/lib/repositories/applications";
import { addTimelineSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const parsed = addTimelineSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid timeline event" }, { status: 400 });
    }
    const event = await addTimelineEvent(id, parsed.data);
    return NextResponse.json(event, { status: 201 });
  } catch (e) {
    console.error("POST timeline failed", e);
    return NextResponse.json({ error: "Failed to add timeline event" }, { status: 500 });
  }
}
