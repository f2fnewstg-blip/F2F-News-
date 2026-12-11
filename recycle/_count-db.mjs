import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
try {
  const [categories, articles, settings, videos] = await Promise.all([
    p.category.count(),
    p.newsarticle.count(),
    p.websitesettings.count(),
    p.video.count(),
  ]);
  console.log({ categories, articles, settings, videos });
} finally {
  await p.$disconnect();
}
