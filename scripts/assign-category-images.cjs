const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const assetsDir = path.join(
  process.env.USERPROFILE || "",
  ".cursor",
  "projects",
  "d-news-website",
  "assets",
);
const outDir = path.join(process.cwd(), "public", "images", "categories");

const MAP = [
  ["telangana", "category-telangana.jpg"],
  ["andhra-pradesh", "category-andhra-pradesh.jpg"],
  ["national", "category-national.jpg"],
  ["international", "category-international.jpg"],
  ["politics", "category-politics.jpg"],
  ["cinema", "category-cinema.jpg"],
  ["sports", "category-sports.jpg"],
  ["business", "category-business.jpg"],
  ["technology", "category-technology.jpg"],
  ["health", "category-health.jpg"],
  ["crime", "category-crime.jpg"],
  ["education", "category-education.jpg"],
];

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  for (const [slug, file] of MAP) {
    const src = path.join(assetsDir, file);
    const destName = `${slug}.jpg`;
    const dest = path.join(outDir, destName);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing generated image: ${src}`);
    }
    fs.copyFileSync(src, dest);
    const image = `/images/categories/${destName}`;
    const updated = await prisma.category.updateMany({
      where: { slug },
      data: { image },
    });
    console.log(`${slug}: ${image} (${updated.count} row)`);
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
