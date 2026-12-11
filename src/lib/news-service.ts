import { ArticleStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { newsArticleSchema } from "@/lib/validations";
import { sanitizeContent } from "@/lib/sanitize";
import { createSlug } from "@/lib/utils";
import { uniqueSlug } from "@/lib/slug";
import { nullable, safeUrl } from "@/lib/api";

export const newsCreateSchema = newsArticleSchema;
export const newsUpdateSchema = newsArticleSchema.partial();
export type NewsInput = z.infer<typeof newsUpdateSchema>;

type Existing = { id: string; slug: string; status: ArticleStatus; publishedat: Date | null; scheduledat: Date | null };

export class NewsValidationError extends Error {}

function parseDate(value: string | null | undefined, label: string) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new NewsValidationError(`${label} is not a valid date`);
  return d;
}

function url(value: string | undefined, label: string) {
  if (value === undefined) return undefined;
  const v = safeUrl(value);
  if (v === undefined) throw new NewsValidationError(`${label} must be a site path or an http(s) URL`);
  return v;
}

async function tagConnections(names: string[]) {
  const seen = new Map<string, string>();
  for (const raw of names) {
    const name = raw.trim().slice(0, 60);
    const slug = createSlug(name);
    if (name && slug && !seen.has(slug)) seen.set(slug, name);
  }
  const tags = await Promise.all(
    [...seen].slice(0, 15).map(([slug, name]) =>
      prisma.tag.upsert({ where: { slug }, update: {}, create: { name, slug }, select: { id: true } }),
    ),
  );
  return tags.map((t) => ({ tag: { connect: { id: t.id } } }));
}

/**
 * Turn validated input into prisma data. Works for create (existing = null) and partial updates.
 * Handles slug uniqueness, status/date rules, sanitising and tag linking.
 */
export async function buildArticleData(input: NewsInput, existing: Existing | null) {
  const data: Prisma.NewsarticleUncheckedUpdateInput = {};
  const now = new Date();

  if (input.title !== undefined) data.title = input.title;
  if (input.excerpt !== undefined) data.excerpt = nullable(input.excerpt);
  if (input.content !== undefined) data.content = sanitizeContent(input.content);
  if (input.categoryid !== undefined) data.categoryid = input.categoryid;
  if (input.featuredimage !== undefined) data.featuredimage = url(input.featuredimage, "Featured image");
  if (input.imagealt !== undefined) data.imagealt = nullable(input.imagealt);
  if (input.imagecaption !== undefined) data.imagecaption = nullable(input.imagecaption);
  if (input.isfeatured !== undefined) data.isfeatured = input.isfeatured;
  if (input.isbreaking !== undefined) data.isbreaking = input.isbreaking;
  if (input.istrending !== undefined) data.istrending = input.istrending;
  if (input.seotitle !== undefined) data.seotitle = nullable(input.seotitle);
  if (input.metadescription !== undefined) data.metadescription = nullable(input.metadescription);
  if (input.canonicalurl !== undefined) data.canonicalurl = url(input.canonicalurl, "Canonical URL");
  if (input.ogimage !== undefined) data.ogimage = url(input.ogimage, "OG image");

  // Slug: explicit slug wins, otherwise derive from title on create. Never silently change it on edit.
  const wantedSlug = input.slug ? createSlug(input.slug) : existing ? null : createSlug(input.title ?? "");
  if (wantedSlug !== null && wantedSlug !== existing?.slug) {
    data.slug = await uniqueSlug(
      wantedSlug,
      async (s) => !!(await prisma.newsarticle.findFirst({ where: { slug: s, NOT: existing ? { id: existing.id } : undefined }, select: { id: true } })),
      "news",
    );
  }

  // Status & dates
  const status = input.status ?? existing?.status ?? ArticleStatus.DRAFT;
  data.status = status;

  if (status === ArticleStatus.SCHEDULED) {
    const scheduled = parseDate(input.scheduledat ?? existing?.scheduledat?.toISOString(), "Scheduled date");
    if (!scheduled) throw new NewsValidationError("Pick a date and time to schedule this article");
    const unchanged = existing?.scheduledat?.getTime() === scheduled.getTime();
    if (!unchanged && scheduled.getTime() <= now.getTime()) {
      throw new NewsValidationError("Scheduled time must be in the future");
    }
    data.scheduledat = scheduled;
    data.publishedat = null;
  } else if (status === ArticleStatus.PUBLISHED) {
    data.scheduledat = null;
    data.publishedat = parseDate(input.publishedat, "Published date") ?? existing?.publishedat ?? now;
  } else {
    data.scheduledat = null;
  }

  if (input.tags !== undefined) {
    const create = await tagConnections(input.tags);
    // `deleteMany` is only valid on update; on create there is nothing to replace.
    data.tags = existing ? { deleteMany: {}, create } : { create };
  }

  return data;
}

/** Keep old URLs working: record old -> new and flatten any chain that pointed at the old slug. */
export async function recordSlugRedirect(tx: Prisma.TransactionClient, oldSlug: string, newSlug: string) {
  if (oldSlug === newSlug) return;
  await tx.slugredirect.deleteMany({ where: { oldslug: newSlug } });
  await tx.slugredirect.updateMany({ where: { newslug: oldSlug }, data: { newslug: newSlug } });
  await tx.slugredirect.upsert({
    where: { oldslug: oldSlug },
    update: { newslug: newSlug },
    create: { oldslug: oldSlug, newslug: newSlug },
  });
}

/** Shape returned to the admin form (tags flattened to names). */
export const articleDetailInclude = {
  tags: { select: { tag: { select: { name: true } } } },
  category: { select: { id: true, name: true } },
  author: { select: { id: true, name: true } },
} satisfies Prisma.NewsarticleInclude;

type ArticleWithTags = Prisma.NewsarticleGetPayload<{ include: typeof articleDetailInclude }>;

export function serializeArticle(article: ArticleWithTags) {
  const { tags, ...rest } = article;
  return { ...rest, tags: tags.map((t) => t.tag.name) };
}
