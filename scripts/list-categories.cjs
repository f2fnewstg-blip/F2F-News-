const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

prisma.category
  .findMany({
    where: { isactive: true },
    orderBy: { sortorder: "asc" },
    select: { id: true, name: true, nameen: true, slug: true, image: true },
  })
  .then(async (rows) => {
    console.log(JSON.stringify(rows, null, 2));
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
