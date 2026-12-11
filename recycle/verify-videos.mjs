import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
const videos = await p.video.findMany({
  select: {
    title: true,
    slug: true,
    youtubeid: true,
    isfeatured: true,
    ispublished: true,
  },
});
const s = await p.websitesettings.findUnique({
  where: { id: "default" },
  select: { youtubeurl: true, youtubchannelurl: true },
});
console.log(JSON.stringify({ videos, settings: s }, null, 2));
await p.$disconnect();
