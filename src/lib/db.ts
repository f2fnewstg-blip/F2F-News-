import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrisma() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function isStaleClient(client: PrismaClient) {
  // After schema adds (e.g. Adbanner), an old global singleton can miss new delegates.
  return typeof (client as { adbanner?: { findMany?: unknown } }).adbanner?.findMany !== "function";
}

function getClient() {
  const existing = globalForPrisma.prisma;
  if (existing && !isStaleClient(existing)) return existing;

  if (existing) {
    void existing.$disconnect().catch(() => undefined);
  }

  const client = createPrisma();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }
  return client;
}

export const prisma = getClient();
