import { NextResponse } from "next/server";
import {
  getApplications,
  createApplication,
} from "@/lib/repositories/applications";
import { getFirstUserId } from "@/lib/repositories/user";
import { createApplicationSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const applications = await getApplications();
    return NextResponse.json(applications);
  } catch (e) {
    console.error("GET /api/applications failed", e);
    return NextResponse.json({ error: "Failed to load applications" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }
    const userId = await getFirstUserId();
    if (!userId) {
      return NextResponse.json({ error: "No user found — run the seed first" }, { status: 500 });
    }
    const application = await createApplication({ ...parsed.data, userId });
    return NextResponse.json(application, { status: 201 });
  } catch (e) {
    console.error("POST /api/applications failed", e);
    return NextResponse.json({ error: "Failed to create application" }, { status: 500 });
  }
}
