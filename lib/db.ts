import { PrismaClient } from "@prisma/client";

// Prevents multiple Prisma instances in dev (Next.js hot reload issue)
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    // SECURITY FIX [M-6]: Only log queries in development to prevent data leaks in prod logs
    log: process.env.NODE_ENV === "development" ? ["query"] : [],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
