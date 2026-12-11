import { prisma } from "@/lib/db";
import { adBannerSchema } from "@/lib/validations";
import {
  fail,
  MANAGE_SITE,
  ok,
  parseBody,
  requireRole,
  revalidatePublic,
  route,
  safeUrl,
} from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = adBannerSchema.partial();

export const PATCH = route<Ctx>(async (req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const parsed = await parseBody(req, updateSchema);
  if (!parsed.ok) return parsed.response;
  const d = parsed.data;

  const existing = await prisma.adbanner.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return fail("Banner not found", 404);

  let linkurl: string | null | undefined;
  if (d.linkurl !== undefined) {
    const link = safeUrl(d.linkurl);
    if (d.linkurl.trim() && link === undefined) {
      return fail("linkurl: Invalid URL", 400);
    }
    linkurl = link ?? null;
  }

  const banner = await prisma.adbanner.update({
    where: { id },
    data: {
      ...(d.name !== undefined && { name: d.name }),
      ...(d.imageurl !== undefined && { imageurl: d.imageurl }),
      ...(linkurl !== undefined && { linkurl }),
      ...(d.position !== undefined && { position: d.position }),
      ...(d.isactive !== undefined && { isactive: d.isactive }),
      ...(d.sortorder !== undefined && { sortorder: d.sortorder }),
      ...(d.startdate !== undefined && { startdate: d.startdate ? new Date(d.startdate) : null }),
      ...(d.enddate !== undefined && { enddate: d.enddate ? new Date(d.enddate) : null }),
    },
  });
  revalidatePublic();
  return ok(banner);
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const existing = await prisma.adbanner.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return fail("Banner not found", 404);

  await prisma.adbanner.delete({ where: { id } });
  revalidatePublic();
  return ok({ success: true });
});
