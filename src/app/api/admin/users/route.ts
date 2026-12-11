import { hash } from "bcryptjs";
import { prisma } from "@/lib/db";
import { userCreateSchema } from "@/lib/validations";
import { fail, listParams, MANAGE_USERS, ok, parseBody, requireRole, route } from "@/lib/api";

export const GET = route(async (req) => {
  const guard = await requireRole(MANAGE_USERS);
  if (!guard.ok) return guard.response;

  const { page, pageSize, skip } = listParams(req);
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isactive: true,
        createdat: true,
        updatedat: true,
        _count: { select: { articles: true } },
      },
      orderBy: { createdat: "desc" },
      take: pageSize,
      skip,
    }),
    prisma.user.count(),
  ]);

  return ok({ items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

export const POST = route(async (req) => {
  const guard = await requireRole(MANAGE_USERS);
  if (!guard.ok) return guard.response;

  const parsed = await parseBody(req, userCreateSchema);
  if (!parsed.ok) return parsed.response;
  const d = parsed.data;

  if (guard.user.role !== "ADMIN" && (d.role === "ADMIN" || d.role === "EDITOR")) {
    return fail("Only the owner can create owner accounts", 403);
  }

  const email = d.email.toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return fail("A user with this email already exists", 409);

  const user = await prisma.user.create({
    data: {
      name: d.name,
      email,
      passwordhash: await hash(d.password, 12),
      role: d.role,
      isactive: d.isactive ?? true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isactive: true,
      createdat: true,
    },
  });

  return ok(user, 201);
});
