import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

// SQLite driver adapter (Prisma 7 requires a driver adapter at runtime).
// V1 uses SQLite; switching to Postgres = swap this adapter for @prisma/adapter-pg
// and point DATABASE_URL at Supabase/Neon — no other code changes.
function databaseFile(): string {
  const url = process.env.DATABASE_URL ?? "file:./dev.db";
  const file = url.replace(/^file:/, "");
  // resolve relative to the prisma/ folder when the SQLite file lives there
  return file;
}

const adapter = new PrismaBetterSqlite3({ url: databaseFile() });

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
