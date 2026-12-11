import { ArticleStatus, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";
import { BRANCH_ADDRESS, BRANCH_MAPS_EMBED, DEFAULT_CATEGORIES } from "@/lib/constants";
import { prisma } from "@/lib/db";
import {
  DEFAULT_SITE_SETTINGS,
  STARTER_ARTICLES,
  STARTER_PROMO_VIDEO,
} from "@/lib/starter-content";
import { createSlug } from "@/lib/utils";

/**
 * First-deploy bootstrap: only runs when the DB has zero categories / no published news.
 * Upserts starter content — never deletes or resets existing production rows.
 */
let bootstrapped = false;
let inflight: Promise<void> | null = null;

async function ensureTags(names: string[]) {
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

export async function ensureBootstrapContent() {
  if (bootstrapped) return;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      // Prisma client may be mid-regenerate during HMR — skip until delegates exist.
      if (
        typeof prisma.category?.count !== "function" ||
        typeof prisma.newsarticle?.count !== "function"
      ) {
        console.warn("[bootstrap] Prisma client not ready; run `npx prisma generate`.");
        return;
      }

      const [categoryCount, articleCount] = await Promise.all([
        prisma.category.count(),
        prisma.newsarticle.count({ where: { status: ArticleStatus.PUBLISHED } }),
      ]);
      if (categoryCount > 0 && articleCount > 0) {
        bootstrapped = true;
        return;
      }

      const email = (process.env.ADMIN_EMAIL || "owner@f2fnews.com").toLowerCase();
      const password = process.env.ADMIN_PASSWORD || "Owner@F2F2026!";
      const passwordhash = await hash(password, 12);

      const admin = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          name: process.env.ADMIN_NAME || "F2F Owner",
          email,
          passwordhash,
          role: UserRole.ADMIN,
        },
      });

      if (categoryCount === 0) {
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
            ...DEFAULT_SITE_SETTINGS,
            contactaddress: BRANCH_ADDRESS,
            mapsembedurl: BRANCH_MAPS_EMBED,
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
      }

      const categories = await prisma.category.findMany({ orderBy: { sortorder: "asc" } });
      if (categories.length === 0) {
        bootstrapped = true;
        return;
      }

      const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

      if (articleCount === 0) {
        const now = Date.now();
        for (let i = 0; i < STARTER_ARTICLES.length; i++) {
          const article = STARTER_ARTICLES[i];
          const category = bySlug[article.categorySlug] ?? categories[0];
          const featuredimage = category.image || `/images/categories/${article.categorySlug}.jpg`;
          const tagLinks = await ensureTags(article.tags);

          await prisma.newsarticle.upsert({
            where: { slug: article.slug },
            update: {},
            create: {
              title: article.title,
              slug: article.slug,
              excerpt: article.excerpt,
              content: article.content,
              categoryid: category.id,
              authorid: admin.id,
              featuredimage,
              imagealt: article.title,
              status: ArticleStatus.PUBLISHED,
              publishedat: new Date(now - i * 3_600_000),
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

      const videoCount = await prisma.video.count();
      if (videoCount === 0) {
        const youtubeid = STARTER_PROMO_VIDEO.youtubeid;
        await prisma.video.upsert({
          where: { slug: STARTER_PROMO_VIDEO.slug },
          update: {},
          create: {
            title: STARTER_PROMO_VIDEO.title,
            slug: STARTER_PROMO_VIDEO.slug,
            description: STARTER_PROMO_VIDEO.description,
            youtubeurl: `https://www.youtube.com/watch?v=${youtubeid}`,
            youtubeid,
            thumbnail: `https://i.ytimg.com/vi/${youtubeid}/hqdefault.jpg`,
            categoryid: bySlug[STARTER_PROMO_VIDEO.categorySlug]?.id ?? categories[0].id,
            isfeatured: true,
            ispublished: true,
            publishedat: STARTER_PROMO_VIDEO.publishedat,
          },
        });
      }

      console.info("[bootstrap] Empty database primed with categories and starter news.");
      bootstrapped = true;
    } catch (error) {
      console.error("[bootstrap] Failed to prime empty database", error);
      bootstrapped = false;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}
