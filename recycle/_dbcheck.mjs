import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
try {
  console.log("users", await p.user.count(), "articles", await p.newsarticle.count(), "cats", await p.category.count());
} catch (e) {
  console.log("ERR", e.code, String(e.message).split("\n").slice(-3).join(" "));
} finally {
  await p.$disconnect();
}
