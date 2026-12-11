import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
try {
  await p.$executeRaw`SELECT 1`;
  const n = await p.newsarticle.count();
  console.log("DB_OK", "articles=", n);
} catch (e) {
  console.error("DB_FAIL", e.message);
  process.exitCode = 1;
} finally {
  await p.$disconnect();
}
