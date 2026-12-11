import { ArticleStatus, Prisma } from "@prisma/client";
import { ensureBootstrapContent } from "@/lib/bootstrap";
import { prisma } from "@/lib/db";
import { PAGE_SIZE } from "@/lib/constants";
import { publishDueScheduledArticles } from "@/lib/publish";

export function getPublishedWhere(now = new Date()): Prisma.NewsarticleWhereInput {
  return {
    status: ArticleStatus.PUBLISHED,
    AND: [
      {
        OR: [{ publishedat: null }, { publishedat: { lte: now } }],
      },
      {
        OR: [{ scheduledat: null }, { scheduledat: { lte: now } }],
      },
    ],
  };
}

export const articleCardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  featuredimage: true,
  imagealt: true,
  publishedat: true,
  updatedat: true,
  isfeatured: true,
  isbreaking: true,
  istrending: true,
  category: {
    select: { id: true, name: true, slug: true, nameen: true, image: true },
  },
  author: {
    select: { id: true, name: true },
  },
} satisfies Prisma.NewsarticleSelect;

export type ArticleCard = Prisma.NewsarticleGetPayload<{
  select: typeof articleCardSelect;
}>;

/** Prefer article photo; fall back to the category cover by desk name. */
export function articleCoverImage(
  article: Pick<ArticleCard, "featuredimage" | "category"> | {
    featuredimage?: string | null;
    category?: { image?: string | null } | null;
  },
) {
  return article.featuredimage || article.category?.image || null;
}

async function ensurePublishedState() {
  await ensureBootstrapContent();
  await publishDueScheduledArticles();
}

export async function getWebsiteSettings() {
  await ensureBootstrapContent();
  let settings = await prisma.websitesettings.findUnique({
    where: { id: "default" },
  });
  if (!settings) {
    settings = await prisma.websitesettings.create({
      data: { id: "default" },
    });
  }
  return settings;
}

export async function getActiveCategories() {
  await ensureBootstrapContent();
  return prisma.category.findMany({
    where: { isactive: true },
    orderBy: { sortorder: "asc" },
  });
}

/** Categories with live published article counts for the directory page. */
export async function getCategoriesDirectory() {
  await ensurePublishedState();
  const published = getPublishedWhere();
  return prisma.category.findMany({
    where: { isactive: true },
    orderBy: { sortorder: "asc" },
    include: {
      _count: {
        select: {
          articles: { where: published },
        },
      },
    },
  });
}

export async function getBreakingNews(limit = 10) {
  await ensurePublishedState();
  return prisma.newsarticle.findMany({
    where: { ...getPublishedWhere(), isbreaking: true },
    select: articleCardSelect,
    orderBy: { publishedat: "desc" },
    take: limit,
  });
}

export async function getFeaturedArticles(limit = 5) {
  await ensurePublishedState();
  return prisma.newsarticle.findMany({
    where: { ...getPublishedWhere(), isfeatured: true },
    select: articleCardSelect,
    orderBy: { publishedat: "desc" },
    take: limit,
  });
}

export async function getLatestArticles(limit = 8, skip = 0) {
  await ensurePublishedState();
  return prisma.newsarticle.findMany({
    where: getPublishedWhere(),
    select: articleCardSelect,
    orderBy: { publishedat: "desc" },
    take: limit,
    skip,
  });
}

export async function getTrendingArticles(limit = 6) {
  await ensurePublishedState();
  return prisma.newsarticle.findMany({
    where: { ...getPublishedWhere(), istrending: true },
    select: articleCardSelect,
    orderBy: { publishedat: "desc" },
    take: limit,
  });
}

export async function getArticlesByCategory(categoryId: string, limit = 4) {
  await ensurePublishedState();
  return prisma.newsarticle.findMany({
    where: { ...getPublishedWhere(), categoryid: categoryId },
    select: articleCardSelect,
    orderBy: { publishedat: "desc" },
    take: limit,
  });
}

export async function getPopularArticles(limit = 6) {
  await ensurePublishedState();
  return prisma.newsarticle.findMany({
    where: getPublishedWhere(),
    select: articleCardSelect,
    orderBy: [{ viewcount: "desc" }, { publishedat: "desc" }],
    take: limit,
  });
}

export async function getPaginatedArticles({
  page = 1,
  pageSize = PAGE_SIZE,
  categorySlug,
  q,
}: {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  q?: string;
}) {
  await ensurePublishedState();
  const where: Prisma.NewsarticleWhereInput = {
    ...getPublishedWhere(),
    ...(categorySlug
      ? { category: { slug: categorySlug, isactive: true } }
      : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { excerpt: { contains: q, mode: "insensitive" } },
            { content: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.newsarticle.findMany({
      where,
      select: articleCardSelect,
      orderBy: { publishedat: "desc" },
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
    prisma.newsarticle.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getArticleBySlug(slug: string) {
  await ensurePublishedState();
  return prisma.newsarticle.findFirst({
    where: { slug, ...getPublishedWhere() },
    include: {
      category: true,
      author: { select: { id: true, name: true, image: true } },
      tags: { include: { tag: true } },
    },
  });
}

export async function getRelatedArticles(
  categoryId: string,
  excludeId: string,
  limit = 4,
) {
  await ensurePublishedState();
  return prisma.newsarticle.findMany({
    where: {
      ...getPublishedWhere(),
      categoryid: categoryId,
      id: { not: excludeId },
    },
    select: articleCardSelect,
    orderBy: { publishedat: "desc" },
    take: limit,
  });
}

export async function getAdjacentArticles(publishedAt: Date | null, id: string) {
  if (!publishedAt) return { prev: null, next: null };
  await ensurePublishedState();

  const [prev, next] = await Promise.all([
    prisma.newsarticle.findFirst({
      where: {
        ...getPublishedWhere(),
        OR: [
          { publishedat: { lt: publishedAt } },
          { publishedat: publishedAt, id: { lt: id } },
        ],
      },
      select: { title: true, slug: true },
      orderBy: [{ publishedat: "desc" }, { id: "desc" }],
    }),
    prisma.newsarticle.findFirst({
      where: {
        ...getPublishedWhere(),
        OR: [
          { publishedat: { gt: publishedAt } },
          { publishedat: publishedAt, id: { gt: id } },
        ],
      },
      select: { title: true, slug: true },
      orderBy: [{ publishedat: "asc" }, { id: "asc" }],
    }),
  ]);

  return { prev, next };
}

export async function getPublishedVideos({
  page = 1,
  pageSize = PAGE_SIZE,
  categorySlug,
}: {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
}) {
  const where: Prisma.VideoWhereInput = {
    ispublished: true,
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
  };

  const [items, total, featured] = await Promise.all([
    prisma.video.findMany({
      where,
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { publishedat: "desc" },
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
    prisma.video.count({ where }),
    prisma.video.findFirst({
      where: { ispublished: true, isfeatured: true },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { publishedat: "desc" },
    }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    featured,
  };
}

export async function resolveArticleSlug(slug: string) {
  const redirect = await prisma.slugredirect.findUnique({
    where: { oldslug: slug },
  });
  return redirect?.newslug ?? null;
}

export async function getActiveBanners(position?: string) {
  // Stale Prisma singletons (dev hot-reload before `prisma generate`) lack new delegates.
  if (typeof prisma.adbanner?.findMany !== "function") {
    console.warn("[queries] prisma.adbanner missing — restart next after prisma generate");
    return [];
  }

  const now = new Date();
  return prisma.adbanner.findMany({
    where: {
      isactive: true,
      ...(position ? { position } : {}),
      AND: [
        { OR: [{ startdate: null }, { startdate: { lte: now } }] },
        { OR: [{ enddate: null }, { enddate: { gte: now } }] },
      ],
    },
    orderBy: [{ sortorder: "asc" }, { createdat: "desc" }],
  });
}

export async function getTagBySlug(slug: string) {
  return prisma.tag.findUnique({ where: { slug } });
}

export async function getPaginatedArticlesByTag({
  tagSlug,
  page = 1,
  pageSize = PAGE_SIZE,
}: {
  tagSlug: string;
  page?: number;
  pageSize?: number;
}) {
  await ensurePublishedState();
  const where: Prisma.NewsarticleWhereInput = {
    ...getPublishedWhere(),
    tags: { some: { tag: { slug: tagSlug } } },
  };

  const [items, total] = await Promise.all([
    prisma.newsarticle.findMany({
      where,
      select: articleCardSelect,
      orderBy: { publishedat: "desc" },
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
    prisma.newsarticle.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAuthorById(id: string) {
  return prisma.user.findFirst({
    where: { id, isactive: true },
    select: { id: true, name: true, image: true, role: true },
  });
}

export async function getPaginatedArticlesByAuthor({
  authorId,
  page = 1,
  pageSize = PAGE_SIZE,
}: {
  authorId: string;
  page?: number;
  pageSize?: number;
}) {
  await ensurePublishedState();
  const where: Prisma.NewsarticleWhereInput = {
    ...getPublishedWhere(),
    authorid: authorId,
  };

  const [items, total] = await Promise.all([
    prisma.newsarticle.findMany({
      where,
      select: articleCardSelect,
      orderBy: { publishedat: "desc" },
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
    prisma.newsarticle.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getRssArticles(limit = 40) {
  await ensurePublishedState();
  return prisma.newsarticle.findMany({
    where: getPublishedWhere(),
    select: {
      title: true,
      slug: true,
      excerpt: true,
      featuredimage: true,
      publishedat: true,
      updatedat: true,
      category: { select: { name: true } },
      author: { select: { name: true } },
    },
    orderBy: { publishedat: "desc" },
    take: limit,
  });
}
