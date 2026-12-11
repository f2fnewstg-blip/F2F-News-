import { prisma } from "@/lib/db";
import { can, fail, listParams, ok, parseBody, requireRole, revalidatePublic, route } from "@/lib/api";
import { listNews } from "@/lib/admin-queries";
import {
  NewsValidationError,
  articleDetailInclude,
  buildArticleData,
  newsCreateSchema,
  serializeArticle,
} from "@/lib/news-service";
import type { Prisma } from "@prisma/client";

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

export const GET = route(async (req) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const { sp, page, pageSize } = listParams(req);
  return ok(
    await listNews({
      page,
      pageSize,
      q: sp.get("q")?.trim() || undefined,
      status: sp.get("status") || undefined,
      categoryid: sp.get("categoryid") || undefined,
      flag: sp.get("flag") || undefined,
    }),
  );
});

export const POST = route(async (req) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const parsed = await parseBody(req, newsCreateSchema);
  if (!parsed.ok) return parsed.response;

  const limited = clampEmployeePayload(parsed.data, guard.user.role);
  if ("error" in limited) return fail(limited.error, 403);

  const category = await prisma.category.findUnique({ where: { id: limited.categoryid }, select: { id: true } });
  if (!category) return fail("Selected category does not exist", 400);

  let data: Prisma.NewsarticleUncheckedUpdateInput;
  try {
    data = await buildArticleData(limited, null);
  } catch (error) {
    if (error instanceof NewsValidationError) return fail(error.message, 400);
    throw error;
  }

  const article = await prisma.newsarticle.create({
    // Author is always the signed-in user; never trusted from the client.
    data: { ...data, authorid: guard.user.id } as Prisma.NewsarticleUncheckedCreateInput,
    include: articleDetailInclude,
  });

  revalidatePublic();
  return ok(serializeArticle(article), 201);
});
