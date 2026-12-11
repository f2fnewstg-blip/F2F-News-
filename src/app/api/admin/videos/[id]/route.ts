import { prisma } from "@/lib/db";
import { videoSchema } from "@/lib/validations";
import { fail, MANAGE_SITE, nullable, ok, parseBody, requireRole, revalidatePublic, route } from "@/lib/api";
import { createSlug, extractYoutubeId, youtubeThumbnail } from "@/lib/utils";
import { uniqueSlug } from "@/lib/slug";

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = videoSchema.partial();

export const GET = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const video = await prisma.video.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });
  if (!video) return fail("Video not found", 404);
  return ok(video);
});

export const PATCH = route<Ctx>(async (req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const parsed = await parseBody(req, updateSchema);
  if (!parsed.ok) return parsed.response;
  const d = parsed.data;

  const existing = await prisma.video.findUnique({ where: { id }, select: { slug: true, youtubeid: true } });
  if (!existing) return fail("Video not found", 404);

  let youtubeid: string | undefined;
  if (d.youtubeurl) {
    const parsedId = extractYoutubeId(d.youtubeurl);
    if (!parsedId) return fail("Could not read a YouTube video ID from that URL", 400);
    youtubeid = parsedId;
  }

  let publishedat: Date | undefined;
  if (d.publishedat) {
    publishedat = new Date(d.publishedat);
    if (Number.isNaN(publishedat.getTime())) return fail("Published date is not valid", 400);
  }

  let slug: string | undefined;
  if (d.slug && createSlug(d.slug) !== existing.slug) {
    slug = await uniqueSlug(
      d.slug,
      async (s) => !!(await prisma.video.findFirst({ where: { slug: s, NOT: { id } }, select: { id: true } })),
      "video",
    );
  }

  // Thumbnail: explicit value wins; if the video changed and none is given, regenerate from YouTube.
  const thumbnail =
    d.thumbnail !== undefined
      ? (nullable(d.thumbnail) ?? youtubeThumbnail(youtubeid ?? existing.youtubeid))
      : youtubeid && youtubeid !== existing.youtubeid
        ? youtubeThumbnail(youtubeid)
        : undefined;

  const video = await prisma.video.update({
    where: { id },
    data: {
      ...(d.title !== undefined && { title: d.title }),
      ...(slug && { slug }),
      ...(d.description !== undefined && { description: nullable(d.description) }),
      ...(d.youtubeurl && youtubeid && { youtubeurl: d.youtubeurl, youtubeid }),
      ...(thumbnail && { thumbnail }),
      ...(d.categoryid !== undefined && { categoryid: nullable(d.categoryid) }),
      ...(d.isfeatured !== undefined && { isfeatured: d.isfeatured }),
      ...(d.ispublished !== undefined && { ispublished: d.ispublished }),
      ...(publishedat && { publishedat }),
      ...(d.seotitle !== undefined && { seotitle: nullable(d.seotitle) }),
      ...(d.metadescription !== undefined && { metadescription: nullable(d.metadescription) }),
    },
  });
  revalidatePublic();
  return ok(video);
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const guard = await requireRole(MANAGE_SITE);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  await prisma.video.delete({ where: { id } });
  revalidatePublic();
  return ok({ success: true });
});
