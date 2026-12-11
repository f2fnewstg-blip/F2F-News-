import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { Prisma, type UserRole } from "@prisma/client";
import { z, type ZodType } from "zod";
import { auth } from "@/lib/auth";
import { can, rolesWith, type Permission } from "@/lib/permissions";

/** Anyone who can sign into the CMS (all staff roles). */
export const CONTENT_ROLES: UserRole[] = ["ADMIN", "MANAGER", "EMPLOYEE", "EDITOR", "AUTHOR"];
/** Site owner only — settings and owner accounts. */
export const ADMIN_ONLY: UserRole[] = rolesWith("settings");
/** Owner + manager — staff accounts. */
export const MANAGE_USERS: UserRole[] = rolesWith("users");
/** Owner + manager — structure, ads, and inbox. */
export const MANAGE_SITE: UserRole[] = rolesWith("categories");
/** Roles that can publish live articles. */
export const PUBLISH_ROLES: UserRole[] = rolesWith("news.publish");

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export type SessionUser = { id: string; role: UserRole; name?: string | null; email?: string | null };

type Guard = { ok: true; user: SessionUser } | { ok: false; response: NextResponse };

/** Every admin endpoint must call this first. Rejects when there is no session or the role is not allowed. */
export async function requireRole(roles: UserRole[] = CONTENT_ROLES): Promise<Guard> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return { ok: false, response: fail("Unauthorized", 401) };
  if (!roles.includes(user.role)) return { ok: false, response: fail("Forbidden", 403) };
  return { ok: true, user };
}

/** Same as requireRole, but keyed by a named permission from the access matrix. */
export async function requirePermission(permission: Permission): Promise<Guard> {
  return requireRole(rolesWith(permission));
}

export { can };

type Parsed<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

/** Parse a JSON body with a zod schema and return a uniform 400 on failure. */
export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<Parsed<T>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return { ok: false, response: fail("Invalid JSON body", 400) };
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue?.path.join(".");
    return {
      ok: false,
      response: fail(field ? `${field}: ${issue.message}` : (issue?.message ?? "Invalid input"), 400, {
        fields: z.flattenError(result.error).fieldErrors,
      }),
    };
  }
  return { ok: true, data: result.data };
}

/** Wrap a route handler so unexpected / Prisma errors become clean JSON responses. */
export function route<Ctx = unknown>(handler: (req: Request, ctx: Ctx) => Promise<Response>) {
  return async (req: Request, ctx: Ctx): Promise<Response> => {
    try {
      return await handler(req, ctx);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") return fail("A record with the same unique value already exists", 409);
        if (error.code === "P2025") return fail("Record not found", 404);
        if (error.code === "P2003") return fail("Related record does not exist or is still in use", 400);
      }
      console.error("[api]", req.method, new URL(req.url).pathname, error);
      return fail("Internal server error", 500);
    }
  };
}

export function listParams(req: Request, defaultSize = 20) {
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize")) || defaultSize));
  return { sp, page, pageSize, skip: (page - 1) * pageSize };
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Public pages read from the same tables; refresh anything cached after content changes. */
export function revalidatePublic() {
  revalidatePath("/", "layout");
  for (const tag of ["settings", "categories", "articles", "videos", "ads"] as const) {
    revalidateTag(tag, { expire: 0 });
  }
}

/** Empty string / whitespace -> null, otherwise trimmed. */
export function nullable(value?: string | null) {
  const v = value?.trim();
  return v ? v : null;
}

/** Only allow site-relative paths or http(s) URLs (blocks javascript:, data: etc.). */
export function safeUrl(value?: string | null) {
  const v = nullable(value);
  if (!v) return null;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:" ? v : undefined;
  } catch {
    return undefined;
  }
}
