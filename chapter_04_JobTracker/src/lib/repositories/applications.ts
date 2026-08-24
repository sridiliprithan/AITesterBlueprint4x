import { prisma } from "@/lib/prisma";
import type { ApplicationStage, ContactType } from "@prisma/client";

export type ApplicationWithRelations = Awaited<ReturnType<typeof getApplications>>[number];

export async function getApplications() {
  return prisma.application.findMany({
    include: {
      company: true,
      contacts: true,
      timeline: { orderBy: { date: "desc" } },
      notes: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getApplicationById(id: string) {
  return prisma.application.findUnique({
    where: { id },
    include: {
      company: true,
      contacts: true,
      timeline: { orderBy: { date: "desc" } },
      notes: { orderBy: { createdAt: "desc" } },
    },
  });
}

export type CreateApplicationInput = {
  company: string;
  role: string;
  location?: string;
  salary?: string;
  jobUrl?: string;
  jobDescription?: string;
  stage: ApplicationStage;
  matchScore?: number;
  appliedAt?: string | null;
  userId: string;
};

export async function createApplication(input: CreateApplicationInput) {
  const company = await prisma.company.upsert({
    where: { name: input.company },
    update: { location: input.location ?? undefined },
    create: { name: input.company, location: input.location ?? null },
  });

  return prisma.application.create({
    data: {
      role: input.role,
      location: input.location,
      salary: input.salary,
      jobUrl: input.jobUrl,
      jobDescription: input.jobDescription,
      stage: input.stage,
      matchScore: input.matchScore,
      appliedAt: input.appliedAt ? new Date(input.appliedAt) : input.appliedAt === "" ? null : new Date(),
      userId: input.userId,
      companyId: company.id,
    },
    include: { company: true },
  });
}

export type UpdateApplicationInput = {
  company?: string;
  role?: string;
  location?: string | null;
  salary?: string | null;
  jobUrl?: string | null;
  jobDescription?: string | null;
  matchScore?: number | null;
  appliedAt?: string | null;
};

export async function updateApplication(id: string, input: UpdateApplicationInput) {
  const data: Record<string, unknown> = { ...input };

  if (input.appliedAt !== undefined) {
    data.appliedAt = input.appliedAt ? new Date(input.appliedAt) : null;
  }

  // company change: upsert the company and re-link
  if (input.company) {
    const company = await prisma.company.upsert({
      where: { name: input.company },
      update: {},
      create: { name: input.company },
    });
    data.companyId = company.id;
  }
  delete data.company;

  return prisma.application.update({
    where: { id },
    data,
    include: { company: true },
  });
}

export async function updateApplicationStage(id: string, stage: ApplicationStage) {
  return prisma.application.update({
    where: { id },
    data: { stage },
  });
}

export async function deleteApplication(id: string) {
  return prisma.application.delete({ where: { id } });
}

export async function addContact(
  applicationId: string,
  input: { name: string; type: ContactType; email?: string; phone?: string }
) {
  return prisma.contact.create({ data: { ...input, applicationId } });
}

export async function addTimelineEvent(
  applicationId: string,
  input: { title: string; date?: string; description?: string }
) {
  return prisma.timelineEvent.create({
    data: {
      title: input.title,
      date: input.date ? new Date(input.date) : new Date(),
      description: input.description,
      applicationId,
    },
  });
}

export async function addNote(applicationId: string, content: string) {
  return prisma.note.create({ data: { content, applicationId } });
}
