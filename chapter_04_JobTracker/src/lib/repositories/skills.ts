import { prisma } from "@/lib/prisma";
import type { SkillCategory } from "@prisma/client";

export async function getSkills() {
  return prisma.skill.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] });
}

export async function upsertSkill(userId: string, input: { category: SkillCategory; name: string; level: number; years?: number }) {
  return prisma.skill.upsert({
    where: { userId_name: { userId, name: input.name } },
    update: { category: input.category, level: input.level, years: input.years ?? 0 },
    create: { ...input, years: input.years ?? 0, userId },
  });
}

export async function deleteSkill(userId: string, name: string) {
  return prisma.skill.deleteMany({ where: { userId, name } });
}

export async function updateSkillLevel(userId: string, name: string, level: number) {
  return prisma.skill.updateMany({ where: { userId, name }, data: { level } });
}
