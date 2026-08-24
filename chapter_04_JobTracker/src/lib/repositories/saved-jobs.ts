import { prisma } from "@/lib/prisma";

export type SavedJobWithMeta = Awaited<ReturnType<typeof getSavedJobs>>[number];

export async function getSavedJobs() {
  return prisma.savedJob.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createSavedJob(input: {
  company: string;
  role: string;
  url?: string;
  jd: string;
  extracted?: unknown;
  matchScore?: number;
  userId: string;
}) {
  return prisma.savedJob.create({
    data: {
      company: input.company,
      role: input.role,
      url: input.url,
      jd: input.jd,
      extracted: input.extracted ?? undefined,
      matchScore: input.matchScore,
      userId: input.userId,
    },
  });
}

export async function deleteSavedJob(id: string) {
  return prisma.savedJob.delete({ where: { id } });
}
