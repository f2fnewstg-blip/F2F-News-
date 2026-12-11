import { prisma } from "@/lib/db";
import { fail, nullable, ok, parseBody, requireRole, route } from "@/lib/api";
import { mediaUpdateSchema } from "@/lib/validations";
import { removeStoredFile } from "@/lib/upload";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const parsed = await parseBody(req, mediaUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const media = await prisma.media.update({
    where: { id },
    data: { ...(parsed.data.alttext !== undefined && { alttext: nullable(parsed.data.alttext) }) },
  });
  return ok(media);
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) return fail("Media not found", 404);

  await prisma.media.delete({ where: { id } });
  await removeStoredFile(media);
  return ok({ success: true });
});
