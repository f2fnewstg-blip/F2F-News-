import { prisma } from "@/lib/db";
import { categorySchema } from "@/lib/validations";
import { fail, MANAGE_SITE, nullable, ok, parseBody, requireRole, revalidatePublic, route } from "@/lib/api";
import { createSlug } from "@/lib/utils";
import { uniqueSlug } from "@/lib/slug";

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = categorySchema.partial();

export const GET = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { articles: true, videos: true } } },
  });
  if (!category) return fail("Category not found", 404);
  return ok(category);
});

export const PATCH = route<Ctx>(async (req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const parsed = await parseBody(req, updateSchema);
  if (!parsed.ok) return parsed.response;
  const d = parsed.data;

  const existing = await prisma.category.findUnique({ where: { id }, select: { slug: true } });
  if (!existing) return fail("Category not found", 404);

  let slug: string | undefined;
  if (d.slug && createSlug(d.slug) !== existing.slug) {
    slug = await uniqueSlug(
      d.slug,
      async (s) => !!(await prisma.category.findFirst({ where: { slug: s, NOT: { id } }, select: { id: true } })),
      "category",
    );
  }

  const category = await prisma.category.update({
    where: { id },
    data: {
      ...(d.name !== undefined && { name: d.name }),
      ...(d.nameen !== undefined && { nameen: nullable(d.nameen) }),
      ...(slug && { slug }),
      ...(d.description !== undefined && { description: nullable(d.description) }),
      ...(d.image !== undefined && { image: nullable(d.image) }),
      ...(d.seotitle !== undefined && { seotitle: nullable(d.seotitle) }),
      ...(d.metadescription !== undefined && { metadescription: nullable(d.metadescription) }),
      ...(d.sortorder !== undefined && { sortorder: d.sortorder }),
      ...(d.isactive !== undefined && { isactive: d.isactive }),
    },
  });
  revalidatePublic();
  return ok(category);
});

/**
 * DELETE /api/admin/categories/:id[?reassignto=<categoryId>]
 * Articles block deletion unless they are moved to another category with `reassignto`.
 * Videos have an optional category, so they are moved too (or detached when no target is given).
 */
export const DELETE = route<Ctx>(async (req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const reassignTo = new URL(req.url).searchParams.get("reassignto");

  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { articles: true, videos: true } } },
  });
  if (!category) return fail("Category not found", 404);

  const { articles, videos } = category._count;

  if (articles > 0 && !reassignTo) {
    return fail(
      `This category has ${articles} article(s). Choose another category to move them to before deleting.`,
      409,
      { articles, videos, requiresReassign: true },
    );
  }

  if (reassignTo) {
    if (reassignTo === id) return fail("Cannot reassign to the category being deleted", 400);
    const target = await prisma.category.findUnique({ where: { id: reassignTo }, select: { id: true } });
    if (!target) return fail("Target category does not exist", 400);
  }

  await prisma.$transaction([
    prisma.newsarticle.updateMany({ where: { categoryid: id }, data: { categoryid: reassignTo ?? undefined } }),
    prisma.video.updateMany({ where: { categoryid: id }, data: { categoryid: reassignTo ?? null } }),
    prisma.category.delete({ where: { id } }),
  ]);

  revalidatePublic();
  return ok({ success: true, movedArticles: reassignTo ? articles : 0 });
});
