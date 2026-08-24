import { prisma } from "@/lib/prisma";

export async function getFirstUserId() {
  const user = await prisma.user.findFirst({ select: { id: true } });
  return user?.id ?? null;
}

export async function getUser() {
  const user = await prisma.user.findFirst({
    include: {
      skills: { orderBy: [{ category: "asc" }, { name: "asc" }] },
      _count: {
        select: {
          applications: true,
          savedJobs: true,
        },
      },
    },
  });
  return user;
}
