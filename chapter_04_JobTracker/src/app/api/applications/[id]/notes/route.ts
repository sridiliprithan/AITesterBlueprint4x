import { NextResponse } from "next/server";
import { addNote } from "@/lib/repositories/applications";
import { addNoteSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const parsed = addNoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid note" }, { status: 400 });
    }
    const note = await addNote(id, parsed.data.content);
    return NextResponse.json(note, { status: 201 });
  } catch (e) {
    console.error("POST note failed", e);
    return NextResponse.json({ error: "Failed to add note" }, { status: 500 });
  }
}
