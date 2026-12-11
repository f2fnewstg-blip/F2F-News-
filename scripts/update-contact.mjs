import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  const updated = await prisma.websitesettings.update({
    where: { id: "default" },
    data: {
      contactemail: "f2fnewes9885@gmail.com",
      contactphone: "+91 90305 40026",
      contactphonealt: "+91 97054 40026",
      contactphonealtlabel: "Tirupati Rao",
    },
  });

  console.log("OK", {
    email: updated.contactemail,
    phone: updated.contactphone,
    alt: updated.contactphonealt,
    altLabel: updated.contactphonealtlabel,
  });
} catch (error) {
  console.error("FAIL", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
