import { prisma } from "@/lib/db";
import { listParams, MANAGE_SITE, ok, requireRole, route } from "@/lib/api";
import { InquiryStatus, type Prisma } from "@prisma/client";

export const GET = route(async (req) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { sp, page, pageSize, skip } = listParams(req);
  const status = sp.get("status");
  const q = sp.get("q")?.trim();
  const where: Prisma.ContactinquiryWhereInput = {
    ...(status && status in InquiryStatus ? { status: status as InquiryStatus } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { subject: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.contactinquiry.findMany({ where, orderBy: { createdat: "desc" }, take: pageSize, skip }),
    prisma.contactinquiry.count({ where }),
  ]);
  return ok({ items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});
