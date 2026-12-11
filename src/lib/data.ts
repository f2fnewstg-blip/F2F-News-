import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db";
import {
  getActiveBanners,
  getActiveCategories,
  getCategoriesDirectory,
  getAdjacentArticles,
  getArticleBySlug,
  getArticlesByCategory,
  getAuthorById,
  getBreakingNews,
  getFeaturedArticles,
  getLatestArticles,
  getPaginatedArticles,
  getPaginatedArticlesByAuthor,
  getPaginatedArticlesByTag,
  getPopularArticles,
  getPublishedVideos,
  getPublishedWhere,
  getRelatedArticles,
  getRssArticles,
  getTagBySlug,
  getTrendingArticles,
  getWebsiteSettings,
  resolveArticleSlug,
} from "@/lib/queries";

/**
 * Cached read layer for the public site (Cache Components).
 *
 * - Every function is a data-level `use cache` so pages can be prerendered
 *   into the static shell and revalidated in the background.
 * - Each function degrades to an empty result when the database is
 *   unreachable, so a DB blip never takes the public site down.
 * - Tags: "settings", "categories", "articles", "videos" - the admin side can
 *   call `revalidateTag(tag, "max")` after a mutation for instant refresh.
 */

async function safe<T>(run: () => Promise<T>, fallback: T, label: string): Promise<T> {
  try {
    return await run();
  } catch (error) {
    console.error(`[data] ${label} failed`, error);
    return fallback;
  }
}

export async function cachedSettings() {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");
  return safe(() => getWebsiteSettings(), null, "settings");
}

export async function cachedCategories() {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");
  return safe(() => getActiveCategories(), [], "categories");
}

export async function cachedCategoriesDirectory() {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories", "articles");
  return safe(() => getCategoriesDirectory(), [], "categories-directory");
}

export async function cachedBreaking(limit = 8) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getBreakingNews(limit), [], "breaking");
}

export async function cachedFeatured(limit = 5) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getFeaturedArticles(limit), [], "featured");
}

export async function cachedLatest(limit = 8, skip = 0) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getLatestArticles(limit, skip), [], "latest");
}

export async function cachedTrending(limit = 6) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getTrendingArticles(limit), [], "trending");
}

export async function cachedPopular(limit = 6) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getPopularArticles(limit), [], "popular");
}

export async function cachedByCategory(categoryId: string, limit = 4) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getArticlesByCategory(categoryId, limit), [], "by-category");
}

export async function cachedPage(page: number, pageSize: number, categorySlug?: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(
    () => getPaginatedArticles({ page, pageSize, categorySlug }),
    { items: [], total: 0, page, pageSize, totalPages: 1 },
    "page",
  );
}

/** Search results are keyed by (bounded, trimmed) query; short-lived cache entries only. */
export async function searchArticles(q: string, page: number, pageSize: number) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(
    () => getPaginatedArticles({ page, pageSize, q }),
    { items: [], total: 0, page, pageSize, totalPages: 1 },
    "search",
  );
}

export async function cachedArticle(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles", `article:${slug}`);
  return safe(() => getArticleBySlug(slug), null, "article");
}

export async function cachedRelated(categoryId: string, excludeId: string, limit = 4) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getRelatedArticles(categoryId, excludeId, limit), [], "related");
}

export async function cachedAdjacent(publishedAt: Date | null, id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getAdjacentArticles(publishedAt, id), { prev: null, next: null }, "adjacent");
}

export async function cachedRedirect(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => resolveArticleSlug(slug), null, "slug-redirect");
}

export async function cachedVideos(page: number, pageSize: number) {
  "use cache";
  cacheLife("minutes");
  cacheTag("videos");
  return safe(
    () => getPublishedVideos({ page, pageSize }),
    { items: [], total: 0, page, pageSize, totalPages: 1, featured: null },
    "videos",
  );
}

/* ----------------------------- SEO helpers ----------------------------- */

export async function cachedSitemapEntries() {
  "use cache";
  cacheLife("hours");
  cacheTag("articles", "categories", "videos");
  return safe(
    async () => {
      const [articles, categories] = await Promise.all([
        prisma.newsarticle.findMany({
          where: getPublishedWhere(),
          select: { slug: true, updatedat: true, publishedat: true },
          orderBy: { publishedat: "desc" },
          take: 5000,
        }),
        prisma.category.findMany({
          where: { isactive: true },
          select: { slug: true, updatedat: true },
        }),
      ]);
      return { articles, categories };
    },
    { articles: [], categories: [] },
    "sitemap",
  );
}

export async function cachedNewsSitemapEntries() {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(
    () =>
      prisma.newsarticle.findMany({
        where: {
          ...getPublishedWhere(),
          // Google News only indexes articles published in the last 2 days.
          publishedat: { gte: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
        },
        select: { title: true, slug: true, publishedat: true },
        orderBy: { publishedat: "desc" },
        take: 1000,
      }),
    [],
    "news-sitemap",
  );
}

export async function cachedStaticArticleSlugs(limit = 20) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(
    async () => {
      const rows = await prisma.newsarticle.findMany({
        where: getPublishedWhere(),
        select: { slug: true },
        orderBy: { publishedat: "desc" },
        take: limit,
      });
      return rows.map((r) => r.slug);
    },
    [] as string[],
    "static-slugs",
  );
}

export async function cachedBanners(position?: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("ads");
  return safe(() => getActiveBanners(position), [], "banners");
}

export async function cachedTag(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getTagBySlug(slug), null, "tag");
}

export async function cachedTagPage(tagSlug: string, page: number, pageSize: number) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(
    () => getPaginatedArticlesByTag({ tagSlug, page, pageSize }),
    { items: [], total: 0, page, pageSize, totalPages: 1 },
    "tag-page",
  );
}

export async function cachedAuthor(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getAuthorById(id), null, "author");
}

export async function cachedAuthorPage(authorId: string, page: number, pageSize: number) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(
    () => getPaginatedArticlesByAuthor({ authorId, page, pageSize }),
    { items: [], total: 0, page, pageSize, totalPages: 1 },
    "author-page",
  );
}

export async function cachedRssArticles(limit = 40) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  return safe(() => getRssArticles(limit), [], "rss");
}
