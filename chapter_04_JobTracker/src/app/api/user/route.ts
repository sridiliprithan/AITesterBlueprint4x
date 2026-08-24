import { NextResponse } from "next/server";
import { getUser } from "@/lib/repositories/user";
import { prisma } from "@/lib/prisma";
import { updateUserSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "No user found — run the seed first" }, { status: 404 });
    }
    return NextResponse.json(user);
  } catch (e) {
    console.error("GET /api/user failed", e);
    return NextResponse.json({ error: "Failed to load user" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid user data" }, { status: 400 });
    }
    const existing = await getUser();
    if (!existing) {
      return NextResponse.json({ error: "No user found" }, { status: 404 });
    }
    const user = await prisma.user.update({
      where: { id: existing.id },
      data: parsed.data,
    });
    return NextResponse.json(user);
  } catch (e) {
    console.error("PATCH /api/user failed", e);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
