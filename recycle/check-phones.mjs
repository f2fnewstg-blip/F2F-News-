import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
const r = await p.websitesettings.findUnique({
  where: { id: "default" },
  select: {
    contactphone: true,
    contactphonealt: true,
    contactphonealtlabel: true,
  },
});
console.log(r);

if (!r?.contactphonealt) {
  await p.websitesettings.update({
    where: { id: "default" },
    data: {
      contactphone: r?.contactphone || "+91 90305 40026",
      contactphonealt: "+91 97054 40026",
      contactphonealtlabel: "Gaddala Thirupathi Rao",
    },
  });
  console.log("alt phone restored");
}

await p.$disconnect();
