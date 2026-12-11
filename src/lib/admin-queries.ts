import { ArticleStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { publishDueScheduledArticles } from "@/lib/publish";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";

export type NewsListParams = {
  page?: number;
  pageSize?: number;
  q?: string;
  status?: string;
  categoryid?: string;
  flag?: string;
};

/** Paginated, filterable article list for the admin table + API. */
export async function listNews({ page = 1, pageSize = ADMIN_PAGE_SIZE, q, status, categoryid, flag }: NewsListParams) {
  await publishDueScheduledArticles();

  const where: Prisma.NewsarticleWhereInput = {
    ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { slug: { contains: q, mode: "insensitive" } }] } : {}),
    ...(status && status in ArticleStatus ? { status: status as ArticleStatus } : {}),
    ...(categoryid ? { categoryid } : {}),
    ...(flag === "featured" ? { isfeatured: true } : {}),
    ...(flag === "breaking" ? { isbreaking: true } : {}),
    ...(flag === "trending" ? { istrending: true } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.newsarticle.findMany({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        authorid: true,
        featuredimage: true,
        isfeatured: true,
        isbreaking: true,
        istrending: true,
        publishedat: true,
        scheduledat: true,
        updatedat: true,
        viewcount: true,
        category: { select: { id: true, name: true } },
        author: { select: { id: true, name: true } },
      },
      orderBy: { updatedat: "desc" },
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
    prisma.newsarticle.count({ where }),
  ]);

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

/** Categories + existing tag names used by the article form. */
export async function getNewsFormOptions() {
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({
      select: { id: true, name: true, nameen: true },
      orderBy: { sortorder: "asc" },
    }),
    prisma.tag.findMany({ select: { name: true }, orderBy: { name: "asc" }, take: 300 }),
  ]);
  return { categories, tagSuggestions: tags.map((t) => t.name) };
}

export async function getDashboardStats() {
  await publishDueScheduledArticles();

  const [byStatus, categories, videos, contactPending, adPending, subscribers, views, recent] = await Promise.all([
    prisma.newsarticle.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.category.count(),
    prisma.video.count(),
    prisma.contactinquiry.count({ where: { status: "PENDING" } }),
    prisma.advertisinginquiry.count({ where: { status: "PENDING" } }),
    prisma.newslettersubscriber.count({ where: { isactive: true } }),
    prisma.newsarticle.aggregate({ _sum: { viewcount: true } }),
    prisma.newsarticle.findMany({
      select: {
        id: true,
        title: true,
        status: true,
        updatedat: true,
        publishedat: true,
        category: { select: { name: true } },
        author: { select: { name: true } },
      },
      orderBy: { updatedat: "desc" },
      take: 8,
    }),
  ]);

  const count = (s: ArticleStatus) => byStatus.find((g) => g.status === s)?._count._all ?? 0;
  return {
    articles: {
      total: byStatus.reduce((n, g) => n + g._count._all, 0),
      published: count("PUBLISHED"),
      draft: count("DRAFT"),
      scheduled: count("SCHEDULED"),
    },
    categories,
    videos,
    contactPending,
    adPending,
    subscribers,
    views: views._sum.viewcount ?? 0,
    recent,
  };
}
