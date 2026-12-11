import { prisma } from "@/lib/db";
import { settingsSchema } from "@/lib/validations";
import { ADMIN_ONLY, nullable, ok, parseBody, requireRole, revalidatePublic, route } from "@/lib/api";
import { sanitizeContent } from "@/lib/sanitize";
import type { Prisma } from "@prisma/client";

/** Long-form legal pages are stored as HTML and sanitised on write. */
const HTML_FIELDS = ["privatypolicy", "termsandconditions", "disclaimer"] as const;

export const GET = route(async () => {
  const guard = await requireRole(ADMIN_ONLY);
  if (!guard.ok) return guard.response;

  const settings = await prisma.websitesettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
  return ok(settings);
});

async function save(req: Request) {
  const guard = await requireRole(ADMIN_ONLY);
  if (!guard.ok) return guard.response;

  const parsed = await parseBody(req, settingsSchema);
  if (!parsed.ok) return parsed.response;

  // "" -> null so cleared fields are stored consistently; websitename is required and kept as-is.
  const { websitename, newsletterenabled, livetvenabled, ...rest } = parsed.data;
  const data: Prisma.WebsitesettingsUncheckedUpdateInput = { websitename };
  if (newsletterenabled !== undefined) data.newsletterenabled = newsletterenabled;
  if (livetvenabled !== undefined) data.livetvenabled = livetvenabled;
  for (const [key, value] of Object.entries(rest)) {
    (data as Record<string, unknown>)[key] = nullable(value as string | undefined);
  }
  for (const key of HTML_FIELDS) {
    const html = data[key];
    if (typeof html === "string") data[key] = sanitizeContent(html);
  }

  const settings = await prisma.websitesettings.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...(data as Prisma.WebsitesettingsUncheckedCreateInput) },
  });
  revalidatePublic();
  return ok(settings);
}

export const PUT = route(save);
export const PATCH = route(save);
