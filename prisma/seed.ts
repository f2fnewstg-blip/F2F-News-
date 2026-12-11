import { PrismaClient, ArticleStatus, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";
import { BRANCH_ADDRESS, BRANCH_MAPS_EMBED, DEFAULT_CATEGORIES } from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  const staff = [
    {
      name: process.env.ADMIN_NAME || "F2F Owner",
      email: (process.env.ADMIN_EMAIL || "owner@f2fnews.com").toLowerCase(),
      role: UserRole.ADMIN,
      password: process.env.ADMIN_PASSWORD || "Owner@F2F2026!",
    },
    {
      name: process.env.MANAGER_NAME || "F2F Manager",
      email: (process.env.MANAGER_EMAIL || "manager@f2fnews.com").toLowerCase(),
      role: UserRole.MANAGER,
      password: process.env.MANAGER_PASSWORD || "Manager@F2F2026!",
    },
    {
      name: process.env.EMPLOYEE_NAME || "F2F Employee",
      email: (process.env.EMPLOYEE_EMAIL || "employee@f2fnews.com").toLowerCase(),
      role: UserRole.EMPLOYEE,
      password: process.env.EMPLOYEE_PASSWORD || "Employee@F2F2026!",
    },
  ] as const;

  for (const member of staff) {
    const passwordhash = await hash(member.password, 12);
    await prisma.user.upsert({
      where: { email: member.email },
      update: { name: member.name, passwordhash, role: member.role, isactive: true },
      create: {
        name: member.name,
        email: member.email,
        passwordhash,
        role: member.role,
      },
    });
  }

  const admin = await prisma.user.findUniqueOrThrow({
    where: { email: staff[0].email },
  });

  for (const category of DEFAULT_CATEGORIES) {
    const image = `/images/categories/${category.slug}.jpg`;
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        nameen: category.nameen,
        sortorder: category.sortorder,
        isactive: true,
        image,
      },
      create: {
        name: category.name,
        nameen: category.nameen,
        slug: category.slug,
        sortorder: category.sortorder,
        image,
        description: `${category.nameen} news from F2F News Channel.`,
        seotitle: `${category.name} | F2F News Channel`,
        metadescription: `Latest ${category.nameen} news and updates from F2F News Channel.`,
      },
    });
  }

  await prisma.websitesettings.upsert({
    where: { id: "default" },
    update: {
      contactaddress: BRANCH_ADDRESS,
      mapsembedurl: BRANCH_MAPS_EMBED,
    },
    create: {
      id: "default",
      websitename: "F2F News Channel",
      tagline: "FACTS 2 FACE",
      logo: "/images/f2f-logo.png",
      favicon: "/favicon.ico",
      contactemail: "f2fnewes9885@gmail.com",
      contactphone: "+91 90305 40026",
      contactphonealt: "+91 97054 40026",
      contactphonealtlabel: "Gaddala Thirupathi Rao",
      contactaddress: BRANCH_ADDRESS,
      mapsembedurl: BRANCH_MAPS_EMBED,
      facebookurl: "",
      instagramurl: "",
      twitterurl: "",
      youtubeurl: "https://www.youtube.com/channel/UCXujTnKYyfZV1JA3Burj2FQ",
      youtubchannelurl: "https://www.youtube.com/channel/UCXujTnKYyfZV1JA3Burj2FQ",
      footertext:
        "F2F News Channel brings factual Telugu news coverage for readers across Telangana, Andhra Pradesh and beyond.",
      aboutcontent:
        "F2F News Channel is a Telugu digital news platform dedicated to clear, timely and factual reporting. We cover Telangana, Andhra Pradesh, national and international developments with a focus on accuracy, public interest and responsible journalism.\n\nOur newsroom combines leadership experience with ground reporting, camera operations and digital publishing to keep audiences informed every day.",
      missioncontent:
        "To deliver clear, timely and factual Telugu news that helps readers understand the issues that shape their communities.",
      visioncontent:
        "To be a trusted digital news destination for Telugu audiences across Telangana, Andhra Pradesh and beyond.",
      valuescontent:
        "Accuracy, fairness, clarity and public interest guide every story we publish.",
      commitmentcontent:
        "We are committed to responsible journalism, careful verification and respectful coverage of the people and places we report on.",
      privatypolicy: "",
      termsandconditions: "",
      disclaimer: "",
      seodefaulttitle: "F2F News Channel | Telugu News",
      seodefaultdescription:
        "F2F News Channel - Latest Telugu news from Telangana, Andhra Pradesh, national and international desk.",
      newsletterenabled: true,
    },
  });

  const categories = await prisma.category.findMany({ orderBy: { sortorder: "asc" } });
  const telangana = categories.find((c) => c.slug === "telangana") ?? categories[0];
  const politics = categories.find((c) => c.slug === "politics") ?? categories[0];
  const cinema = categories.find((c) => c.slug === "cinema") ?? categories[0];

  const sampleArticles = [
    {
      title: "తెలంగాణలో ముఖ్యమైన అభివృద్ధి పథకాలపై సమీక్ష",
      slug: "telangana-development-schemes-review",
      excerpt:
        "తెలంగాణలో కీలక అభివృద్ధి పథకాల అమలుపై అధికారులు సమీక్ష నిర్వహించారు. వివరాలు త్వరలో నవీకరించబడతాయి.",
      content:
        "<p>తెలంగాణ రాష్ట్రంలో కీలక అభివృద్ధి పథకాల అమలు పరిస్థితిపై అధికారులు సమీక్ష నిర్వహించారు.</p><p>ఈ వార్తా నమూనా F2F News Channel CMS ను పరీక్షించడానికి సీడ్ డేటాగా జోడించబడింది. అడ్మిన్ ప్యానెల్ నుంచి సవరించండి లేదా తొలగించండి.</p>",
      categoryid: telangana.id,
      isfeatured: true,
      isbreaking: true,
      istrending: true,
    },
    {
      title: "రాజకీయ పరిణామాలు: కీలక సమావేశాలు కొనసాగుతున్నాయి",
      slug: "political-developments-key-meetings",
      excerpt:
        "రాజకీయ పార్టీల్లో కీలక చర్చలు కొనసాగుతున్నాయి. అధికారిక వివరాలు వచ్చిన వెంటనే నవీకరణ ఇవ్వబడుతుంది.",
      content:
        "<p>రాజకీయ వర్గాల్లో కీలక సమావేశాలు కొనసాగుతున్నాయి.</p><p>ఇది డెమో ఆర్టికల్. ప్రచురణకు ముందు వాస్తవ విషయాలతో నవీకరించండి.</p>",
      categoryid: politics.id,
      isfeatured: true,
      isbreaking: false,
      istrending: true,
    },
    {
      title: "సినిమా అప్డేట్: కొత్త ప్రాజెక్టులపై ఉత్సాహం",
      slug: "cinema-update-new-projects",
      excerpt:
        "తెలుగు సినిమా రంగంలో కొత్త ప్రాజెక్టులపై చర్చలు జరుగుతున్నాయి. అధికారిక ప్రకటనలు రాగానే అప్డేట్ చేస్తాం.",
      content:
        "<p>తెలుగు సినిమా ఇండస్ట్రీలో కొత్త ప్రాజెక్టులపై ఉత్సాహం కనిపిస్తోంది.</p><p>ఇది నమూనా కంటెంట్ మాత్రమే.</p>",
      categoryid: cinema.id,
      isfeatured: false,
      isbreaking: false,
      istrending: false,
    },
  ];

  for (const article of sampleArticles) {
    const categoryImage =
      categories.find((c) => c.id === article.categoryid)?.image ||
      `/images/categories/${
        article.categoryid === cinema.id
          ? "cinema"
          : article.categoryid === politics.id
            ? "politics"
            : "telangana"
      }.jpg`;

    await prisma.newsarticle.upsert({
      where: { slug: article.slug },
      update: {
        title: article.title,
        excerpt: article.excerpt,
        content: article.content,
        categoryid: article.categoryid,
        featuredimage: categoryImage,
        imagealt: article.title,
        status: ArticleStatus.PUBLISHED,
        publishedat: new Date(),
        isfeatured: article.isfeatured,
        isbreaking: article.isbreaking,
        istrending: article.istrending,
        seotitle: `${article.title} | F2F News`,
        metadescription: article.excerpt,
      },
      create: {
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        content: article.content,
        categoryid: article.categoryid,
        authorid: admin.id,
        featuredimage: categoryImage,
        status: ArticleStatus.PUBLISHED,
        publishedat: new Date(),
        isfeatured: article.isfeatured,
        isbreaking: article.isbreaking,
        istrending: article.istrending,
        seotitle: `${article.title} | F2F News`,
        metadescription: article.excerpt,
        imagealt: article.title,
      },
    });
  }

  // Only seed the real F2F YouTube channel video (no demo/placeholder clips).
  const channelVideo = {
    title: "F2F News Channel - Promo Special",
    slug: "f2f-news-promo-special",
    description: "Watch the latest promo special from F2F News Channel.",
    youtubeid: "E7Bi-a4lMFs",
    categorySlug: "telangana",
    publishedat: new Date("2026-11-25T07:09:07+00:00"),
  };
  const videoCategory = categories.find((c) => c.slug === channelVideo.categorySlug);
  const youtubeurl = `https://www.youtube.com/watch?v=${channelVideo.youtubeid}`;
  const thumbnail = `https://i.ytimg.com/vi/${channelVideo.youtubeid}/hqdefault.jpg`;

  await prisma.video.upsert({
    where: { slug: channelVideo.slug },
    update: {
      title: channelVideo.title,
      description: channelVideo.description,
      youtubeurl,
      youtubeid: channelVideo.youtubeid,
      thumbnail,
      categoryid: videoCategory?.id ?? null,
      isfeatured: true,
      ispublished: true,
      publishedat: channelVideo.publishedat,
    },
    create: {
      title: channelVideo.title,
      slug: channelVideo.slug,
      description: channelVideo.description,
      youtubeurl,
      youtubeid: channelVideo.youtubeid,
      thumbnail,
      categoryid: videoCategory?.id ?? null,
      isfeatured: true,
      ispublished: true,
      publishedat: channelVideo.publishedat,
    },
  });

  // Drop leftover demo videos / duplicate channel rows from older seeds.
  await prisma.video.deleteMany({
    where: {
      OR: [
        { youtubeid: { not: channelVideo.youtubeid } },
        { youtubeid: channelVideo.youtubeid, slug: { not: channelVideo.slug } },
      ],
    },
  });

  console.log("Seed completed.");
  console.log("");
  console.log("CMS logins (change these after first sign-in):");
  for (const member of staff) {
    const label =
      member.role === UserRole.ADMIN ? "Owner" : member.role === UserRole.MANAGER ? "Manager" : "Employee";
    console.log(`  ${label.padEnd(9)}  ${member.email}  /  ${member.password}`);
  }
  console.log("");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
