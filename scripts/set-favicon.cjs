const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const settings = await prisma.websitesettings.upsert({
    where: { id: "default" },
    update: { favicon: "/favicon.ico" },
    create: { id: "default", favicon: "/favicon.ico" },
  });
  console.log("favicon set", settings.favicon);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
