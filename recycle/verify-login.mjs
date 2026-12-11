import { PrismaClient } from "@prisma/client";
import { compare } from "bcryptjs";
import { config } from "dotenv";

config();

const prisma = new PrismaClient();
const email = (process.argv[2] || "employee@f2fnews.com").toLowerCase();
const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";

try {
  await prisma.$queryRaw`SELECT 1`;
  console.log("DB: connected");
} catch (e) {
  console.error("DB: unreachable", e.message);
  process.exit(1);
}

const user = await prisma.user.findUnique({
  where: { email },
  select: { email: true, role: true, isactive: true, passwordhash: true },
});

if (!user) {
  console.log(`User: NOT FOUND (${email})`);
  process.exit(1);
}

const ok = await compare(password, user.passwordhash);
console.log(`User: ${user.email}`);
console.log(`Role: ${user.role}`);
console.log(`Active: ${user.isactive}`);
console.log(`Password matches ADMIN_PASSWORD/default: ${ok}`);
await prisma.$disconnect();
