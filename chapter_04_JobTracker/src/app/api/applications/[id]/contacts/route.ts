import { NextResponse } from "next/server";
import { addContact } from "@/lib/repositories/applications";
import { addContactSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const parsed = addContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid contact" }, { status: 400 });
    }
    const contact = await addContact(id, parsed.data);
    return NextResponse.json(contact, { status: 201 });
  } catch (e) {
    console.error("POST contact failed", e);
    return NextResponse.json({ error: "Failed to add contact" }, { status: 500 });
  }
}
