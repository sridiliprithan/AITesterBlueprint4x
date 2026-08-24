import { NextResponse } from "next/server";
import { fetchSourceJobs, generateMockJobs } from "@/lib/jobs/providers";
import type { JobsResponse } from "@/lib/jobs/types";

export const dynamic = "force-dynamic";

// GET /api/jobs?query=QA+automation&location=Bangalore&days=7&sources=linkedin,naukri
export async function GET(req: Request) {
  const url = new URL(req.url);
  const query = (url.searchParams.get("query") || "QA automation testing").trim();
  const location = (url.searchParams.get("location") || "India").trim();
  const days = Math.min(Math.max(parseInt(url.searchParams.get("days") || "7", 10), 1), 30);
  const sourcesParam = url.searchParams.get("sources") || "linkedin,naukri";
  const sources = sourcesParam.split(",").filter((s) => s === "linkedin" || s === "naukri") as Array<"linkedin" | "naukri">;

  try {
    const results = await Promise.all(
      sources.map(async (source) => {
        try {
          return await fetchSourceJobs(source, query, location, days);
        } catch {
          return { jobs: generateMockJobs(source, query, location, days), live: false };
        }
      })
    );

    const jobs = results.flatMap((r) => r.jobs);
    const live = results.some((r) => r.live);

    const response: JobsResponse = {
      jobs,
      meta: {
        sources,
        fetchedAt: new Date().toISOString(),
        query,
        location,
        days,
      },
    };

    // Non-2xx signals that we served mock data; the client shows a banner.
    return NextResponse.json(response, { status: live ? 200 : 202 });
  } catch (e) {
    console.error("GET /api/jobs failed", e);
    // Always return something usable — mock data
    const jobs = sources.flatMap((s) => generateMockJobs(s, query, location, days));
    const response: JobsResponse = {
      jobs,
      meta: { sources, fetchedAt: new Date().toISOString(), query, location, days },
    };
    return NextResponse.json(response, { status: 202 });
  }
}
