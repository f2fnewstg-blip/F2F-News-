import { prisma } from "@/lib/db";
import { adBannerSchema } from "@/lib/validations";
import { MANAGE_SITE, ok, parseBody, requireRole, revalidatePublic, route, safeUrl } from "@/lib/api";

export const GET = route(async () => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const items = await prisma.adbanner.findMany({
    orderBy: [{ position: "asc" }, { sortorder: "asc" }, { createdat: "desc" }],
  });
  return ok({ items });
});

export const POST = route(async (req) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const parsed = await parseBody(req, adBannerSchema);
  if (!parsed.ok) return parsed.response;
  const d = parsed.data;

  const link = safeUrl(d.linkurl);
  if (d.linkurl?.trim() && link === undefined) {
    return Response.json({ error: "linkurl: Invalid URL" }, { status: 400 });
  }

  const banner = await prisma.adbanner.create({
    data: {
      name: d.name,
      imageurl: d.imageurl,
      linkurl: link ?? null,
      position: d.position,
      isactive: d.isactive ?? true,
      sortorder: d.sortorder ?? 0,
      startdate: d.startdate ? new Date(d.startdate) : null,
      enddate: d.enddate ? new Date(d.enddate) : null,
    },
  });
  revalidatePublic();
  return ok(banner, 201);
});
