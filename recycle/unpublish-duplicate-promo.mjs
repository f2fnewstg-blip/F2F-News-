import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const result = await prisma.video.updateMany({
    where: { slug: "whatsapp-video-2026-11-21-at-11-23-46-am" },
    data: { ispublished: false, isfeatured: false },
  });
  const published = await prisma.video.count({ where: { ispublished: true } });
  console.log(`Unpublished duplicates: ${result.count}`);
  console.log(`Published videos: ${published}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
