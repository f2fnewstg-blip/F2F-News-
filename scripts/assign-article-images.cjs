const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const categories = await prisma.category.findMany({
    where: { image: { not: null } },
    select: { id: true, slug: true, image: true },
  });

  let updated = 0;
  for (const category of categories) {
    if (!category.image) continue;
    const result = await prisma.newsarticle.updateMany({
      where: {
        categoryid: category.id,
        OR: [{ featuredimage: null }, { featuredimage: "" }],
      },
      data: {
        featuredimage: category.image,
        imagealt: `${category.slug} news`,
      },
    });
    updated += result.count;
    console.log(`${category.slug}: updated ${result.count}`);
  }
  console.log(`Total articles updated: ${updated}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
