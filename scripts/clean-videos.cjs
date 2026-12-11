const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const KEEP_YOUTUBE_ID = "E7Bi-a4lMFs";

async function main() {
  const kept = await prisma.video.findMany({
    where: { youtubeid: KEEP_YOUTUBE_ID },
    orderBy: [{ isfeatured: "desc" }, { ispublished: "desc" }, { createdat: "asc" }],
  });

  if (kept.length === 0) {
    throw new Error(`No video found with youtubeid ${KEEP_YOUTUBE_ID}`);
  }

  const primary = kept[0];

  // Remove every other video (demo / duplicate rows).
  const deletedOthers = await prisma.video.deleteMany({
    where: { youtubeid: { not: KEEP_YOUTUBE_ID } },
  });

  // Keep one copy of the channel video; drop duplicate rows of the same ID.
  const deletedDupes = await prisma.video.deleteMany({
    where: { youtubeid: KEEP_YOUTUBE_ID, id: { not: primary.id } },
  });

  await prisma.video.update({
    where: { id: primary.id },
    data: {
      title: "F2F News Channel - Promo Special",
      ispublished: true,
      isfeatured: true,
      youtubeurl: `https://www.youtube.com/watch?v=${KEEP_YOUTUBE_ID}`,
      thumbnail: `https://i.ytimg.com/vi/${KEEP_YOUTUBE_ID}/hqdefault.jpg`,
    },
  });

  const remaining = await prisma.video.findMany({
    select: { id: true, title: true, youtubeid: true, ispublished: true, isfeatured: true },
  });

  console.log(
    JSON.stringify(
      {
        deletedOthers: deletedOthers.count,
        deletedDupes: deletedDupes.count,
        remaining,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
