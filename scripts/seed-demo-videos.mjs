import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const sampleVideos = [
  {
    title: "F2F News Channel - Promo Special",
    slug: "f2f-news-promo-special",
    description: "Watch the latest promo special from F2F News Channel.",
    youtubeid: "E7Bi-a4lMFs",
    categorySlug: "telangana",
    isfeatured: true,
    publishedat: new Date("2026-11-25T07:09:07+00:00"),
  },
  {
    title: "తెలంగాణ గ్రౌండ్ రిపోర్ట్: ప్రజా సమస్యలు",
    slug: "telangana-ground-report-demo",
    description: "Demo ground report package for the homepage video slider.",
    youtubeid: "M7lc1UVf-VE",
    categorySlug: "telangana",
    isfeatured: false,
    publishedat: new Date("2026-12-01T08:00:00+00:00"),
  },
  {
    title: "ఆంధ్రప్రదేశ్ అప్డేట్: కీలక పరిణామాలు",
    slug: "andhra-pradesh-update-demo",
    description: "Sample Andhra Pradesh desk video for layout testing.",
    youtubeid: "aqz-KE-bpKQ",
    categorySlug: "andhra-pradesh",
    isfeatured: false,
    publishedat: new Date("2026-12-02T09:30:00+00:00"),
  },
  {
    title: "రాజకీయాలు: ఈ వారం ముఖ్యాంశాలు",
    slug: "politics-week-highlights-demo",
    description: "Dummy politics highlights reel for the videos carousel.",
    youtubeid: "YE7VzlLtp-4",
    categorySlug: "politics",
    isfeatured: false,
    publishedat: new Date("2026-12-03T11:15:00+00:00"),
  },
  {
    title: "సినిమా టైం: తెలుగు ఇండస్ట్రీ బజ్",
    slug: "cinema-time-telugu-buzz-demo",
    description: "Sample cinema desk clip used for UI demos.",
    youtubeid: "eIho2S0ZahI",
    categorySlug: "cinema",
    isfeatured: false,
    publishedat: new Date("2026-12-04T14:00:00+00:00"),
  },
  {
    title: "స్పోర్ట్స్ రౌండప్: మ్యాచ్ హైలైట్స్",
    slug: "sports-roundup-demo",
    description: "Dummy sports roundup video for the homepage slider.",
    youtubeid: "LXb3EKWsInQ",
    categorySlug: "sports",
    isfeatured: false,
    publishedat: new Date("2026-12-05T16:45:00+00:00"),
  },
  {
    title: "జాతీయ వార్తలు: టాప్ హెడ్‌లైన్స్",
    slug: "national-top-headlines-demo",
    description: "National desk sample video with thumbnail for carousel density.",
    youtubeid: "ScMzIvxBSi4",
    categorySlug: "national",
    isfeatured: false,
    publishedat: new Date("2026-12-06T10:20:00+00:00"),
  },
  {
    title: "బిజినెస్ బ్రీఫ్: మార్కెట్ అప్డేట్",
    slug: "business-brief-market-update-demo",
    description: "Business brief demo clip so the video strip looks complete.",
    youtubeid: "C0DPdy98e4c",
    categorySlug: "business",
    isfeatured: false,
    publishedat: new Date("2026-12-07T12:10:00+00:00"),
  },
];

async function main() {
  const categories = await prisma.category.findMany();

  for (const video of sampleVideos) {
    const category = categories.find((c) => c.slug === video.categorySlug);
    const youtubeurl = `https://www.youtube.com/watch?v=${video.youtubeid}`;
    const thumbnail = `https://i.ytimg.com/vi/${video.youtubeid}/hqdefault.jpg`;

    await prisma.video.upsert({
      where: { slug: video.slug },
      update: {
        title: video.title,
        description: video.description,
        youtubeurl,
        youtubeid: video.youtubeid,
        thumbnail,
        categoryid: category?.id ?? null,
        isfeatured: video.isfeatured,
        ispublished: true,
        publishedat: video.publishedat,
      },
      create: {
        title: video.title,
        slug: video.slug,
        description: video.description,
        youtubeurl,
        youtubeid: video.youtubeid,
        thumbnail,
        categoryid: category?.id ?? null,
        isfeatured: video.isfeatured,
        ispublished: true,
        publishedat: video.publishedat,
      },
    });
  }

  await prisma.video.updateMany({
    where: { slug: "whatsapp-video-2026-11-21-at-11-23-46-am" },
    data: { ispublished: false, isfeatured: false },
  });

  const videos = await prisma.video.findMany({
    where: { ispublished: true },
    select: { title: true, slug: true, youtubeid: true },
    orderBy: { publishedat: "desc" },
  });

  console.log(`Published videos: ${videos.length}`);
  for (const v of videos) console.log(`- ${v.slug} (${v.youtubeid})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
