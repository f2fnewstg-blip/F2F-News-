import { prisma } from "@/lib/db";
import { can, fail, ok, parseBody, requireRole, revalidatePublic, route } from "@/lib/api";
import {
  NewsValidationError,
  articleDetailInclude,
  buildArticleData,
  newsUpdateSchema,
  recordSlugRedirect,
  serializeArticle,
} from "@/lib/news-service";
import { publishDueScheduledArticles } from "@/lib/publish";
import type { Prisma } from "@prisma/client";

type Ctx = { params: Promise<{ id: string }> };

function clampEmployeePayload<T extends { status?: string; isfeatured?: boolean; isbreaking?: boolean; istrending?: boolean }>(
  data: T,
  role: Parameters<typeof can>[0],
): T | { error: string } {
  if (can(role, "news.publish")) return data;
  if (data.status === "PUBLISHED" || data.status === "ARCHIVED") {
    return { error: "Employees can only save drafts or schedule articles. Ask a manager or owner to publish." };
  }
  return {
    ...data,
    isfeatured: false,
    isbreaking: false,
    istrending: false,
  };
}

export const GET = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const { id } = await params;
  await publishDueScheduledArticles();
  const article = await prisma.newsarticle.findUnique({ where: { id }, include: articleDetailInclude });
  if (!article) return fail("Article not found", 404);
  return ok(serializeArticle(article));
});

export const PATCH = route<Ctx>(async (req, { params }) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const parsed = await parseBody(req, newsUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const existing = await prisma.newsarticle.findUnique({
    where: { id },
    select: { id: true, slug: true, status: true, publishedat: true, scheduledat: true, authorid: true },
  });
  if (!existing) return fail("Article not found", 404);

  if (!can(guard.user.role, "news.manage_all") && existing.authorid !== guard.user.id) {
    return fail("You can only edit your own articles", 403);
  }

  const limited = clampEmployeePayload(parsed.data, guard.user.role);
  if ("error" in limited) return fail(limited.error, 403);

  if (limited.categoryid) {
    const category = await prisma.category.findUnique({ where: { id: limited.categoryid }, select: { id: true } });
    if (!category) return fail("Selected category does not exist", 400);
  }

  let data: Prisma.NewsarticleUncheckedUpdateInput;
  try {
    data = await buildArticleData(limited, existing);
  } catch (error) {
    if (error instanceof NewsValidationError) return fail(error.message, 400);
    throw error;
  }

  const article = await prisma.$transaction(async (tx) => {
    const updated = await tx.newsarticle.update({ where: { id }, data, include: articleDetailInclude });
    if (updated.slug !== existing.slug) await recordSlugRedirect(tx, existing.slug, updated.slug);
    return updated;
  });

  revalidatePublic();
  return ok(serializeArticle(article));
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const existing = await prisma.newsarticle.findUnique({
    where: { id },
    select: { id: true, authorid: true, status: true },
  });
  if (!existing) return fail("Article not found", 404);

  if (!can(guard.user.role, "news.manage_all")) {
    if (existing.authorid !== guard.user.id) return fail("You can only delete your own articles", 403);
    if (existing.status === "PUBLISHED") {
      return fail("Employees cannot delete published articles. Ask a manager or owner.", 403);
    }
  }

  await prisma.newsarticle.delete({ where: { id } });
  revalidatePublic();
  return ok({ success: true });
});
