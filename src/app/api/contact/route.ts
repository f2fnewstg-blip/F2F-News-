import { prisma } from "@/lib/db";
import { contactSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp, fail, nullable, ok, parseBody, route } from "@/lib/api";

export const POST = route(async (req) => {
  const ip = clientIp(req);
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000).success) {
    return fail("Too many requests. Please try again later.", 429);
  }

  // Parse once, then run the honeypot check before validation so bots get a silent success.
  const copy = req.clone();
  const raw = (await copy.json().catch(() => null)) as { website?: unknown } | null;
  if (raw && typeof raw.website === "string" && raw.website.trim() !== "") {
    return ok({ success: true });
  }

  const parsed = await parseBody(req, contactSchema);
  if (!parsed.ok) return parsed.response;
  const { name, email, phone, subject, message } = parsed.data;

  await prisma.contactinquiry.create({
    data: { name, email, phone: nullable(phone), subject, message, ipaddress: ip },
  });
  return ok({ success: true }, 201);
});
