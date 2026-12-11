const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const cats = await prisma.category.findMany({
    select: { slug: true, nameen: true, image: true },
    orderBy: { sortorder: "asc" },
  });
  const arts = await prisma.newsarticle.findMany({
    select: {
      id: true,
      title: true,
      slug: true,
      featuredimage: true,
      category: { select: { slug: true, nameen: true, image: true } },
    },
    orderBy: { publishedat: "desc" },
  });

  console.log("--- CATEGORIES ---");
  for (const c of cats) console.log(`${c.slug}\t${c.image || "NO_IMAGE"}`);

  console.log("--- ARTICLES ---");
  for (const a of arts) {
    console.log(
      `${a.category?.slug}\t${a.featuredimage ? "HAS_IMAGE" : "NO_IMAGE"}\t${a.title.slice(0, 60)}`,
    );
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
