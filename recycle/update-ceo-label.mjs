import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
try {
  const s = await p.websitesettings.update({
    where: { id: "default" },
    data: { contactphonealtlabel: "Gaddala Thirupathi Rao" },
  });
  console.log("updated", s.contactphonealtlabel);
} finally {
  await p.$disconnect();
}
