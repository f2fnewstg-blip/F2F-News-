import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, PlayCircle } from "lucide-react";
import { PAGE_SIZE, BRAND } from "@/lib/constants";
import { cachedSettings, cachedVideos } from "@/lib/data";
import { parsePage } from "@/lib/params";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { EmptyState } from "@/components/news/empty-state";
import { ListSkeleton } from "@/components/news/list-skeleton";
import { Pagination } from "@/components/news/pagination";
import { VideoCard } from "@/components/videos/video-card";
import { YoutubeEmbed } from "@/components/videos/youtube-embed";
import { YoutubeIcon } from "@/components/ui/social-icons";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  searchParams,
}: PageProps<"/videos">): Promise<Metadata> {
  const page = parsePage((await searchParams).page);
  return buildMetadata({
    title: page > 1 ? `Videos - Page ${page}` : "Videos",
    description: "Watch the latest video reports and programs from F2F News Channel.",
    path: page > 1 ? `/videos?page=${page}` : "/videos",
  });
}

export default async function VideosPage({ searchParams }: PageProps<"/videos">) {
  // Do not await searchParams here — that blocks prerender. Pagination stays inside Suspense.
  const settings = await cachedSettings();
  const name = settings?.websitename || BRAND.name;
  const channelUrl =
    settings?.youtubchannelurl?.trim() || settings?.youtubeurl?.trim() || null;

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-deep via-navy to-[#0b2f7a] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 20%, #ed101b 0%, transparent 32%), radial-gradient(circle at 88% 0%, #0755d9 0%, transparent 34%)",
          }}
        />
        <div className="container-page relative py-11 sm:py-14">
          <Breadcrumb tone="dark" items={[{ label: "Videos", href: "/videos" }]} />

          <div className="mt-8 flex flex-col gap-6 lg:mt-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white/60">
                <PlayCircle className="size-3.5 text-brand" aria-hidden="true" />
                Watch
              </p>
              <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
                Videos
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                Latest video reports and programs from {name}. Press play to watch without leaving
                the page.
              </p>
            </div>

            {channelUrl && (
              <a
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "brand", size: "lg" }),
                  "shrink-0 justify-between gap-2",
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <YoutubeIcon className="size-4" />
                  YouTube channel
                </span>
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="bg-[linear-gradient(180deg,#f5f7fb_0%,#ffffff_24%,#ffffff_100%)]">
        <div className="container-page py-10 sm:py-14">
          <Suspense fallback={<ListSkeleton count={PAGE_SIZE / 2} />}>
            <VideoList searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function VideoList({ searchParams }: Pick<PageProps<"/videos">, "searchParams">) {
  const page = parsePage((await searchParams).page);
  const data = await cachedVideos(page, PAGE_SIZE);

  if (data.items.length === 0) {
    return (
      <EmptyState
        title="No videos published yet"
        description="Video reports will appear here soon."
        actionHref={page > 1 ? "/videos" : "/latest-news"}
        actionLabel={page > 1 ? "Back to first page" : "Read latest news"}
      />
    );
  }

  const featured = page === 1 ? data.featured || data.items[0] : null;
  const items = featured ? data.items.filter((v) => v.id !== featured.id) : data.items;

  return (
    <div className="space-y-12">
      {page > 1 && (
        <p className="text-sm font-semibold text-navy/70">Showing page {page}</p>
      )}

      {featured && (
        <section
          aria-label="Featured video"
          className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_22px_50px_-36px_rgba(7,27,85,0.5)]"
        >
          <div className="grid lg:grid-cols-12">
            <div className="lg:col-span-8">
              <YoutubeEmbed
                videoId={featured.youtubeid}
                title={featured.title}
                thumbnail={featured.thumbnail}
                priority
                sizes="(min-width: 1024px) 66vw, 100vw"
                className="rounded-none lg:min-h-full lg:rounded-none"
              />
            </div>
            <div className="flex flex-col justify-center p-5 sm:p-7 lg:col-span-4 lg:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                {featured.category?.name || "Featured"}
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold leading-snug text-navy sm:text-3xl">
                {featured.title}
              </h2>
              {featured.description && (
                <p className="mt-3 line-clamp-5 text-sm leading-relaxed text-muted-foreground">
                  {featured.description}
                </p>
              )}
              {featured.publishedat && (
                <time
                  dateTime={featured.publishedat.toISOString()}
                  className="mt-5 text-xs font-medium uppercase tracking-wide text-navy/55"
                >
                  {formatDate(featured.publishedat)}
                </time>
              )}
              <Link
                href={`https://www.youtube.com/watch?v=${featured.youtubeid}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-bright transition hover:text-brand"
              >
                Open on YouTube
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section aria-labelledby="all-videos-heading">
          <div className="mb-6 flex items-end justify-between gap-3 border-b border-border pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Library</p>
              <h2
                id="all-videos-heading"
                className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl"
              >
                More videos
              </h2>
            </div>
            <p className="hidden text-sm text-muted-foreground sm:block">
              {data.total} video{data.total === 1 ? "" : "s"} published
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}

      <Pagination page={data.page} totalPages={data.totalPages} basePath="/videos" />
    </div>
  );
}
