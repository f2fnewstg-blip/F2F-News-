import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { config } from "dotenv";

config();

const prisma = new PrismaClient();
const email = (process.env.ADMIN_EMAIL || "admin@f2fnews.com").toLowerCase();
const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
const name = process.env.ADMIN_NAME || "F2F Admin";

const passwordhash = await hash(password, 12);

await prisma.user.upsert({
  where: { email },
  update: { name, passwordhash, role: "ADMIN", isactive: true },
  create: { name, email, passwordhash, role: "ADMIN" },
});

console.log(`Admin ready: ${email}`);
console.log("Password: value from ADMIN_PASSWORD in .env (default ChangeMe123!)");
await prisma.$disconnect();
