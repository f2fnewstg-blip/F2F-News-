import { prisma } from "@/lib/db";
import { categorySchema } from "@/lib/validations";
import { MANAGE_SITE, nullable, ok, parseBody, requireRole, revalidatePublic, route } from "@/lib/api";
import { uniqueSlug } from "@/lib/slug";

export const GET = route(async () => {
  // All staff can list categories (needed when writing news).
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const items = await prisma.category.findMany({
    orderBy: [{ sortorder: "asc" }, { name: "asc" }],
    include: { _count: { select: { articles: true, videos: true } } },
  });
  return ok({ items });
});

export const POST = route(async (req) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const parsed = await parseBody(req, categorySchema);
  if (!parsed.ok) return parsed.response;
  const d = parsed.data;

  const slug = await uniqueSlug(
    d.slug || d.nameen || d.name,
    async (s) => !!(await prisma.category.findUnique({ where: { slug: s }, select: { id: true } })),
    "category",
  );

  const category = await prisma.category.create({
    data: {
      name: d.name,
      nameen: nullable(d.nameen),
      slug,
      description: nullable(d.description),
      image: nullable(d.image),
      seotitle: nullable(d.seotitle),
      metadescription: nullable(d.metadescription),
      sortorder: d.sortorder ?? 0,
      isactive: d.isactive ?? true,
    },
  });
  revalidatePublic();
  return ok(category, 201);
});
