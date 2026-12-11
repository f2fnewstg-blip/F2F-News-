import { prisma } from "@/lib/db";
import { listParams, ok, requireRole, route } from "@/lib/api";
import { handleUpload } from "@/lib/upload";
import type { Prisma } from "@prisma/client";

export const GET = route(async (req) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;

  const { sp, page, pageSize, skip } = listParams(req, 24);
  const q = sp.get("q")?.trim();
  const folder = sp.get("folder");
  const where: Prisma.MediaWhereInput = {
    ...(q ? { OR: [{ filename: { contains: q, mode: "insensitive" } }, { alttext: { contains: q, mode: "insensitive" } }] } : {}),
    ...(folder ? { folder } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.media.findMany({ where, orderBy: { createdat: "desc" }, take: pageSize, skip }),
    prisma.media.count({ where }),
  ]);
  return ok({ items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

export const POST = route(async (req) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;
  return handleUpload(req, guard.user);
});
