import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { config } from "dotenv";

config();

const prisma = new PrismaClient();
const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
const passwordhash = await hash(password, 12);

const staff = [
  {
    name: process.env.ADMIN_NAME || "F2F Admin",
    email: (process.env.ADMIN_EMAIL || "admin@f2fnews.com").toLowerCase(),
    role: "ADMIN",
  },
  {
    name: "F2F Manager",
    email: "manager@f2fnews.com",
    role: "MANAGER",
  },
  {
    name: "F2F Employee",
    email: "employee@f2fnews.com",
    role: "EMPLOYEE",
  },
];

for (const user of staff) {
  await prisma.user.upsert({
    where: { email: user.email },
    update: {
      name: user.name,
      passwordhash,
      role: user.role,
      isactive: true,
    },
    create: {
      name: user.name,
      email: user.email,
      passwordhash,
      role: user.role,
      isactive: true,
    },
  });
  console.log(`Ready: ${user.role.padEnd(8)} ${user.email}`);
}

console.log(`Shared password: from ADMIN_PASSWORD in .env (default ChangeMe123!)`);
await prisma.$disconnect();
