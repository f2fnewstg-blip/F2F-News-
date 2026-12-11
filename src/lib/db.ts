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
  // After schema adds or a failed `prisma generate`, the HMR singleton can miss delegates.
  const c = client as {
    category?: { count?: unknown };
    newsarticle?: { count?: unknown };
    websitesettings?: { findUnique?: unknown };
    adbanner?: { findMany?: unknown };
  };
  return (
    typeof c.category?.count !== "function" ||
    typeof c.newsarticle?.count !== "function" ||
    typeof c.websitesettings?.findUnique !== "function" ||
    typeof c.adbanner?.findMany !== "function"
  );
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
