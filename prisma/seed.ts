import { PrismaClient, ArticleStatus, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";
import { BRANCH_ADDRESS, BRANCH_MAPS_EMBED, DEFAULT_CATEGORIES } from "../src/lib/constants";
import {
  DEFAULT_SITE_SETTINGS,
  STARTER_ARTICLES,
  STARTER_PROMO_VIDEO,
} from "../src/lib/starter-content";
import { createSlug } from "../src/lib/utils";

const prisma = new PrismaClient();

async function upsertTags(names: string[]) {
  const links = [];
  for (const raw of names.slice(0, 15)) {
    const name = raw.trim().slice(0, 60);
    const slug = createSlug(name);
    if (!name || !slug) continue;
    const tag = await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
      select: { id: true },
    });
    links.push({ tag: { connect: { id: tag.id } } });
  }
  return links;
}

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
      youtubeurl: DEFAULT_SITE_SETTINGS.youtubeurl,
      youtubchannelurl: DEFAULT_SITE_SETTINGS.youtubchannelurl,
      livetvenabled: DEFAULT_SITE_SETTINGS.livetvenabled,
      livetvtitle: DEFAULT_SITE_SETTINGS.livetvtitle,
      livetvyoutubeurl: DEFAULT_SITE_SETTINGS.livetvyoutubeurl,
      newsletterenabled: DEFAULT_SITE_SETTINGS.newsletterenabled,
      seodefaulttitle: DEFAULT_SITE_SETTINGS.seodefaulttitle,
      seodefaultdescription: DEFAULT_SITE_SETTINGS.seodefaultdescription,
    },
    create: {
      id: "default",
      ...DEFAULT_SITE_SETTINGS,
      contactaddress: BRANCH_ADDRESS,
      mapsembedurl: BRANCH_MAPS_EMBED,
      privatypolicy: "",
      termsandconditions: "",
      disclaimer: "",
    },
  });

  const categories = await prisma.category.findMany({ orderBy: { sortorder: "asc" } });
  const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  // Stagger publish times so latest / adjacent nav feel natural.
  const now = Date.now();

  for (let i = 0; i < STARTER_ARTICLES.length; i++) {
    const article = STARTER_ARTICLES[i];
    const category = bySlug[article.categorySlug] ?? categories[0];
    if (!category) continue;

    const featuredimage = category.image || `/images/categories/${article.categorySlug}.jpg`;
    const publishedat = new Date(now - i * 3_600_000);
    const tagLinks = await upsertTags(article.tags);

    const existing = await prisma.newsarticle.findUnique({
      where: { slug: article.slug },
      select: { id: true },
    });

    if (existing) {
      await prisma.articletag.deleteMany({ where: { articleid: existing.id } });
      await prisma.newsarticle.update({
        where: { id: existing.id },
        data: {
          title: article.title,
          excerpt: article.excerpt,
          content: article.content,
          categoryid: category.id,
          featuredimage,
          imagealt: article.title,
          status: ArticleStatus.PUBLISHED,
          publishedat,
          isfeatured: article.isfeatured,
          isbreaking: article.isbreaking,
          istrending: article.istrending,
          seotitle: `${article.title} | F2F News Channel`,
          metadescription: article.excerpt.slice(0, 180),
          tags: { create: tagLinks },
        },
      });
    } else {
      await prisma.newsarticle.create({
        data: {
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          content: article.content,
          categoryid: category.id,
          authorid: admin.id,
          featuredimage,
          imagealt: article.title,
          status: ArticleStatus.PUBLISHED,
          publishedat,
          isfeatured: article.isfeatured,
          isbreaking: article.isbreaking,
          istrending: article.istrending,
          seotitle: `${article.title} | F2F News Channel`,
          metadescription: article.excerpt.slice(0, 180),
          tags: { create: tagLinks },
        },
      });
    }
  }

  const videoCategory = bySlug[STARTER_PROMO_VIDEO.categorySlug];
  const youtubeurl = `https://www.youtube.com/watch?v=${STARTER_PROMO_VIDEO.youtubeid}`;
  const thumbnail = `https://i.ytimg.com/vi/${STARTER_PROMO_VIDEO.youtubeid}/hqdefault.jpg`;

  await prisma.video.upsert({
    where: { slug: STARTER_PROMO_VIDEO.slug },
    update: {
      title: STARTER_PROMO_VIDEO.title,
      description: STARTER_PROMO_VIDEO.description,
      youtubeurl,
      youtubeid: STARTER_PROMO_VIDEO.youtubeid,
      thumbnail,
      categoryid: videoCategory?.id ?? null,
      isfeatured: true,
      ispublished: true,
      publishedat: STARTER_PROMO_VIDEO.publishedat,
    },
    create: {
      title: STARTER_PROMO_VIDEO.title,
      slug: STARTER_PROMO_VIDEO.slug,
      description: STARTER_PROMO_VIDEO.description,
      youtubeurl,
      youtubeid: STARTER_PROMO_VIDEO.youtubeid,
      thumbnail,
      categoryid: videoCategory?.id ?? null,
      isfeatured: true,
      ispublished: true,
      publishedat: STARTER_PROMO_VIDEO.publishedat,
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
  console.log("Live TV: enabled with F2F YouTube channel embed.");
  console.log("Social: set Facebook / Instagram / X URLs in Admin → Settings when available.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
