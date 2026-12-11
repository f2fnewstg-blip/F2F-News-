const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const ADDRESS =
  "Mail branch: 6-3-788/9, lane, beside Sri Krishna Sweets, opp. Value Zone Mall Road, Sri Ganesh Nagar, Punjagutta Officers Colony, Ameerpet, Hyderabad, Telangana 500082";

const MAPS_SHARE = "https://maps.app.goo.gl/NGBSzxu6UA2UXixa9";

const MAPS_EMBED =
  "https://www.google.com/maps?q=" +
  encodeURIComponent(
    "6-3-788/9, beside Sri Krishna Sweets, opp. Value Zone Mall Road, Sri Ganesh Nagar, Punjagutta Officers Colony, Ameerpet, Hyderabad, Telangana 500082",
  ) +
  "&hl=en&z=17&output=embed";

async function main() {
  const settings = await prisma.websitesettings.upsert({
    where: { id: "default" },
    update: {
      contactaddress: ADDRESS,
      mapsembedurl: MAPS_EMBED,
    },
    create: {
      id: "default",
      contactaddress: ADDRESS,
      mapsembedurl: MAPS_EMBED,
    },
  });

  console.log(
    JSON.stringify(
      {
        contactaddress: settings.contactaddress,
        mapsembedurl: settings.mapsembedurl,
        share: MAPS_SHARE,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
