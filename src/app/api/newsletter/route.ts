import { prisma } from "@/lib/db";
import { newsletterSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp, fail, ok, parseBody, route } from "@/lib/api";

export const POST = route(async (req) => {
  if (!rateLimit(`newsletter:${clientIp(req)}`, 5, 10 * 60_000).success) {
    return fail("Too many requests. Please try again later.", 429);
  }

  const parsed = await parseBody(req, newsletterSchema);
  if (!parsed.ok) return parsed.response;

  const settings = await prisma.websitesettings.findUnique({
    where: { id: "default" },
    select: { newsletterenabled: true },
  });
  if (!settings?.newsletterenabled) return fail("Newsletter signup is currently unavailable", 403);

  const email = parsed.data.email.toLowerCase();
  // Idempotent: re-subscribing reactivates, and the response never reveals whether the address existed.
  await prisma.newslettersubscriber.upsert({
    where: { email },
    update: { isactive: true },
    create: { email },
  });
  return ok({ success: true }, 201);
});
