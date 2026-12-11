/**
 * Import all public videos from a YouTube channel into the Video table.
 * Usage: node scripts/import-youtube-channel.mjs [channelIdOrUrl]
 */
import { PrismaClient } from "@prisma/client";

const CHANNEL =
  process.argv[2] ||
  process.env.YOUTUBE_CHANNEL_ID ||
  "UCXujTnKYyfZV1JA3Burj2FQ";

const prisma = new PrismaClient();

function channelIdFromInput(input) {
  const raw = String(input).trim();
  if (/^UC[\w-]{22}$/.test(raw)) return raw;
  try {
    const u = new URL(raw);
    const m = u.pathname.match(/\/channel\/(UC[\w-]{22})/);
    if (m) return m[1];
  } catch {
    /* ignore */
  }
  throw new Error(`Could not parse channel id from: ${raw}`);
}

function createSlug(input) {
  return String(input)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0c00-\u0c7f\s-]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 160);
}

async function uniqueSlug(base) {
  const root = createSlug(base) || `video-${Date.now().toString(36)}`;
  let candidate = root;
  for (let i = 2; ; i++) {
    const exists = await prisma.video.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
    candidate = `${root}-${i}`;
    if (i > 50) return `${root}-${Date.now().toString(36)}`;
  }
}

function decodeXml(s) {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

async function fetchChannelFeed(channelId) {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`YouTube feed failed: ${res.status}`);
  const xml = await res.text();

  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
  return entries
    .map((entry) => {
      const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
      const title = entry.match(/<media:title>([^<]*)<\/media:title>/)?.[1];
      const description =
        entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] || "";
      const published =
        entry.match(/<published>([^<]+)<\/published>/)?.[1] ||
        entry.match(/<updated>([^<]+)<\/updated>/)?.[1];
      if (!id || !title) return null;
      return {
        youtubeid: id,
        title: decodeXml(title).trim(),
        description: decodeXml(description).trim().slice(0, 2000) || null,
        publishedat: published ? new Date(published) : new Date(),
        youtubeurl: `https://www.youtube.com/watch?v=${id}`,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      };
    })
    .filter(Boolean);
}

async function main() {
  const channelId = channelIdFromInput(CHANNEL);
  const channelUrl = `https://www.youtube.com/channel/${channelId}`;
  console.log(`Fetching videos for ${channelUrl} ...`);

  const videos = await fetchChannelFeed(channelId);
  console.log(`Found ${videos.length} video(s) in the public feed.`);

  await prisma.websitesettings.upsert({
    where: { id: "default" },
    update: {
      youtubeurl: channelUrl,
      youtubchannelurl: channelUrl,
    },
    create: {
      id: "default",
      websitename: "F2F News Channel",
      youtubeurl: channelUrl,
      youtubchannelurl: channelUrl,
    },
  });
  console.log("Updated website YouTube channel URL.");

  // Remove placeholder sample video if present.
  const removed = await prisma.video.deleteMany({
    where: { slug: "f2f-news-sample-video" },
  });
  if (removed.count) console.log("Removed sample placeholder video.");

  let created = 0;
  let updated = 0;

  for (const [index, video] of videos.entries()) {
    const existing = await prisma.video.findFirst({
      where: { youtubeid: video.youtubeid },
      select: { id: true, slug: true },
    });

    if (existing) {
      await prisma.video.update({
        where: { id: existing.id },
        data: {
          title: video.title,
          description: video.description,
          youtubeurl: video.youtubeurl,
          thumbnail: video.thumbnail,
          ispublished: true,
          isfeatured: index === 0,
          publishedat: video.publishedat,
        },
      });
      updated += 1;
      console.log(`Updated: ${video.title}`);
      continue;
    }

    const slug = await uniqueSlug(video.title || video.youtubeid);
    await prisma.video.create({
      data: {
        title: video.title,
        slug,
        description: video.description,
        youtubeurl: video.youtubeurl,
        youtubeid: video.youtubeid,
        thumbnail: video.thumbnail,
        isfeatured: index === 0,
        ispublished: true,
        publishedat: video.publishedat,
        seotitle: `${video.title} | F2F News Channel`,
        metadescription: video.description || video.title,
      },
    });
    created += 1;
    console.log(`Created: ${video.title}`);
  }

  console.log(`Done. created=${created} updated=${updated}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
