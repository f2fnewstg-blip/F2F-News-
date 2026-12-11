import { prisma } from "@/lib/db";
import { fail, MANAGE_SITE, ok, parseBody, requireRole, route } from "@/lib/api";
import { inquiryStatusSchema } from "@/lib/validations";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const inquiry = await prisma.advertisinginquiry.findUnique({ where: { id } });
  if (!inquiry) return fail("Inquiry not found", 404);
  return ok(inquiry);
});

export const PATCH = route<Ctx>(async (req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const parsed = await parseBody(req, inquiryStatusSchema);
  if (!parsed.ok) return parsed.response;

  return ok(await prisma.advertisinginquiry.update({ where: { id }, data: { status: parsed.data.status } }));
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  await prisma.advertisinginquiry.delete({ where: { id } });
  return ok({ success: true });
});
