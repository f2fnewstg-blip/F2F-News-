/**
 * OPTIONAL / DESTRUCTIVE: deletes every Video row except the F2F promo clip.
 * Moved out of prisma/seed.ts so normal seeding never wipes production videos.
 *
 * Usage: node recycle/cleanup-non-channel-videos.mjs
 */
import { PrismaClient } from "@prisma/client";

const KEEP_YOUTUBE_ID = "E7Bi-a4lMFs";
const KEEP_SLUG = "f2f-news-promo-special";
const prisma = new PrismaClient();

try {
  const result = await prisma.video.deleteMany({
    where: {
      OR: [
        { youtubeid: { not: KEEP_YOUTUBE_ID } },
        { youtubeid: KEEP_YOUTUBE_ID, slug: { not: KEEP_SLUG } },
      ],
    },
  });
  console.log(`Deleted ${result.count} video(s). Kept ${KEEP_YOUTUBE_ID}.`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
