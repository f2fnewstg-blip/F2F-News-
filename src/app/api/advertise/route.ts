import { prisma } from "@/lib/db";
import { advertisingSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp, fail, nullable, ok, parseBody, route } from "@/lib/api";

export const POST = route(async (req) => {
  const ip = clientIp(req);
  if (!rateLimit(`advertise:${ip}`, 5, 10 * 60_000).success) {
    return fail("Too many requests. Please try again later.", 429);
  }

  const copy = req.clone();
  const raw = (await copy.json().catch(() => null)) as { website?: unknown } | null;
  if (raw && typeof raw.website === "string" && raw.website.trim() !== "") {
    return ok({ success: true });
  }

  const parsed = await parseBody(req, advertisingSchema);
  if (!parsed.ok) return parsed.response;
  const { companyname, contactperson, email, phone, advertisingtype, budgetrange, message } = parsed.data;

  await prisma.advertisinginquiry.create({
    data: {
      companyname,
      contactperson,
      email,
      phone: nullable(phone),
      advertisingtype,
      budgetrange: nullable(budgetrange),
      message,
      ipaddress: ip,
    },
  });
  return ok({ success: true }, 201);
});
