import { hash } from "bcryptjs";
import { prisma } from "@/lib/db";
import { userUpdateSchema } from "@/lib/validations";
import { fail, MANAGE_USERS, nullable, ok, parseBody, requireRole, route } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole(MANAGE_USERS);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isactive: true,
      image: true,
      createdat: true,
      updatedat: true,
      _count: { select: { articles: true } },
    },
  });
  if (!user) return fail("User not found", 404);
  return ok(user);
});

export const PATCH = route<Ctx>(async (req, { params }) => {
  const guard = await requireRole(MANAGE_USERS);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const parsed = await parseBody(req, userUpdateSchema);
  if (!parsed.ok) return parsed.response;
  const d = parsed.data;

  const existing = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!existing) return fail("User not found", 404);

  if (guard.user.role !== "ADMIN") {
    if (existing.role === "ADMIN" || d.role === "ADMIN") {
      return fail("Only administrators can manage admin users", 403);
    }
  }

  if (d.email) {
    const email = d.email.toLowerCase();
    const clash = await prisma.user.findFirst({
      where: { email, NOT: { id } },
      select: { id: true },
    });
    if (clash) return fail("A user with this email already exists", 409);
  }

  // Keep at least one active admin in the system.
  if (
    existing.role === "ADMIN" &&
    ((d.role && d.role !== "ADMIN") || d.isactive === false)
  ) {
    const otherAdmins = await prisma.user.count({
      where: { role: "ADMIN", isactive: true, NOT: { id } },
    });
    if (otherAdmins === 0) {
      return fail("Cannot demote or disable the last active admin", 400);
    }
  }

  if (id === guard.user.id && d.isactive === false) {
    return fail("You cannot disable your own account", 400);
  }

  const password = nullable(d.password);
  const user = await prisma.user.update({
    where: { id },
    data: {
      ...(d.name !== undefined && { name: d.name }),
      ...(d.email !== undefined && { email: d.email.toLowerCase() }),
      ...(d.role !== undefined && { role: d.role }),
      ...(d.isactive !== undefined && { isactive: d.isactive }),
      ...(password && { passwordhash: await hash(password, 12) }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isactive: true,
      updatedat: true,
    },
  });

  return ok(user);
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole(MANAGE_USERS);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (id === guard.user.id) return fail("You cannot delete your own account", 400);

  const existing = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true, _count: { select: { articles: true } } },
  });
  if (!existing) return fail("User not found", 404);

  if (guard.user.role !== "ADMIN" && existing.role === "ADMIN") {
    return fail("Only administrators can delete admin users", 403);
  }

  if (existing.role === "ADMIN") {
    const otherAdmins = await prisma.user.count({
      where: { role: "ADMIN", isactive: true, NOT: { id } },
    });
    if (otherAdmins === 0) return fail("Cannot delete the last active admin", 400);
  }

  if (existing._count.articles > 0) {
    return fail(
      `This user has ${existing._count.articles} article(s). Reassign or delete those articles first.`,
      409,
    );
  }

  await prisma.user.delete({ where: { id } });
  return ok({ success: true });
});
