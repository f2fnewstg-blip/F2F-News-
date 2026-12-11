import { prisma } from "@/lib/db";
import { videoSchema } from "@/lib/validations";
import { fail, listParams, MANAGE_SITE, nullable, ok, parseBody, requireRole, revalidatePublic, route } from "@/lib/api";
import { extractYoutubeId, youtubeThumbnail } from "@/lib/utils";
import { uniqueSlug } from "@/lib/slug";
import type { Prisma } from "@prisma/client";

export const GET = route(async (req) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { sp, page, pageSize, skip } = listParams(req);
  const q = sp.get("q")?.trim();
  const published = sp.get("published");
  const where: Prisma.VideoWhereInput = {
    ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    ...(published === "true" ? { ispublished: true } : published === "false" ? { ispublished: false } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.video.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      orderBy: { publishedat: "desc" },
      take: pageSize,
      skip,
    }),
    prisma.video.count({ where }),
  ]);
  return ok({ items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

export const POST = route(async (req) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const parsed = await parseBody(req, videoSchema);
  if (!parsed.ok) return parsed.response;
  const d = parsed.data;

  const youtubeid = extractYoutubeId(d.youtubeurl);
  if (!youtubeid) return fail("Could not read a YouTube video ID from that URL", 400);

  const publishedat = d.publishedat ? new Date(d.publishedat) : new Date();
  if (Number.isNaN(publishedat.getTime())) return fail("Published date is not valid", 400);

  const slug = await uniqueSlug(
    d.slug || d.title,
    async (s) => !!(await prisma.video.findUnique({ where: { slug: s }, select: { id: true } })),
    "video",
  );

  const video = await prisma.video.create({
    data: {
      title: d.title,
      slug,
      description: nullable(d.description),
      youtubeurl: d.youtubeurl,
      youtubeid,
      thumbnail: nullable(d.thumbnail) ?? youtubeThumbnail(youtubeid),
      categoryid: nullable(d.categoryid),
      isfeatured: d.isfeatured ?? false,
      ispublished: d.ispublished ?? true,
      publishedat,
      seotitle: nullable(d.seotitle),
      metadescription: nullable(d.metadescription),
    },
  });
  revalidatePublic();
  return ok(video, 201);
});
