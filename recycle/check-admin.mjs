import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const admin = await prisma.user.findFirst({
  where: { role: "ADMIN" },
  select: { email: true, name: true, isactive: true },
});

console.log(admin ? JSON.stringify(admin) : "NO_ADMIN");
await prisma.$disconnect();
