import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Megaphone, Newspaper, PlayCircle, Radio } from "lucide-react";
import {
  cachedByCategory,
  cachedCategories,
  cachedFeatured,
  cachedLatest,
  cachedSettings,
  cachedVideos,
} from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { resolveYoutubeEmbed } from "@/lib/utils";
import { AdSlot } from "@/components/ads/ad-slot";
import { Button } from "@/components/ui/button";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { EmptyState } from "@/components/news/empty-state";
import { FeaturedStory } from "@/components/news/featured-story";
import { NewsCard } from "@/components/news/news-card";
import { NewsSidebar } from "@/components/news/news-sidebar";
import { SectionHeading } from "@/components/news/section-heading";
import { LivePlayer } from "@/components/videos/live-player";
import { VideoSlider } from "@/components/videos/video-slider";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await cachedSettings();
  return buildMetadata({
    // Root layout provides the default title; avoid the "%s | name" template here.
    title: undefined,
    description: settings?.seodefaultdescription,
    path: "/",
  });
}

const MAX_CATEGORY_SECTIONS = 6;

export default async function HomePage() {
  const [settings, categories, featured, latest, videos] = await Promise.all([
    cachedSettings(),
    cachedCategories(),
    cachedFeatured(5),
    cachedLatest(18),
    cachedVideos(1, 10),
  ]);

  // Hero: featured stories first, topped up with the newest articles.
  const heroPool = [...featured, ...latest.filter((a) => !featured.some((f) => f.id === a.id))];
  const [lead, ...rest] = heroPool;
  const topStories = rest.slice(0, 4);
  // Always surface newest stories on the homepage (exclude only the lead to avoid a double hero).
  const latestGrid = latest.filter((a) => a.id !== lead?.id).slice(0, 9);

  const categorySections = (
    await Promise.all(
      categories.slice(0, MAX_CATEGORY_SECTIONS).map(async (category) => ({
        category,
        articles: await cachedByCategory(category.id, 4),
      })),
    )
  ).filter((s) => s.articles.length > 0);

  const siteName = settings?.websitename ?? "F2F News Channel";
  const liveTitle = settings?.livetvtitle?.trim() || "Live TV";
  const liveEmbed =
    settings?.livetvenabled && settings.livetvyoutubeurl
      ? resolveYoutubeEmbed(settings.livetvyoutubeurl)
      : null;

  // Prefer unique catalog videos; fall back to featured if the list is empty.
  const homeVideos =
    videos.items.length > 0
      ? videos.items
      : videos.featured
        ? [videos.featured]
        : [];

  return (
    <>
      <h1 className="sr-only">{siteName} - Telugu news</h1>

      <div className="container-page pt-4">
        <AdSlot position="home_top" />
      </div>

      {/* Hero */}
      <section className="home-atmosphere relative overflow-hidden border-b border-border/60" aria-label="Top stories">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent"
        />
        <div className="container-page py-6 sm:py-9">
          {lead ? (
            <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch lg:gap-6">
              <div className="animate-rise lg:col-span-8">
                <FeaturedStory article={lead} />
              </div>
              <div className="animate-rise stagger-1 lg:col-span-4">
                <aside className="home-panel flex h-full flex-col overflow-hidden rounded-xl border border-border/70">
                  <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3.5 sm:px-5">
                    <div>
                      <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-brand">
                        Now reading
                      </p>
                      <h2 className="text-base font-extrabold text-navy sm:text-lg">Top stories</h2>
                    </div>
                    <Link
                      href="/latest-news"
                      className="text-xs font-semibold text-bright transition-colors hover:text-brand"
                    >
                      All news
                    </Link>
                  </div>
                  {topStories.length > 0 ? (
                    <ol className="divide-y divide-border/70 px-3 sm:px-4">
                      {topStories.map((a) => (
                        <li key={a.id}>
                          <NewsCard
                            article={a}
                            variant="horizontal"
                            showExcerpt={false}
                            className="py-3.5 first:pt-3.5 last:pb-3.5"
                          />
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="p-5 text-sm text-muted-foreground">More stories are on the way.</p>
                  )}
                </aside>
              </div>
            </div>
          ) : (
            <EmptyState
              title="No news published yet"
              description="Fresh stories will appear here as soon as our newsroom publishes them."
              actionHref="/contact-us"
              actionLabel="Contact the newsroom"
            />
          )}
        </div>
      </section>

      {/* Newly published headlines */}
      {latestGrid.length > 0 && (
        <section
          id="latest-news"
          className="relative border-b border-border/60 bg-white"
          aria-label="Latest news"
        >
          <div className="container-page py-10 sm:py-12">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-4">
              <div>
                <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand">
                  <Newspaper className="size-3.5" aria-hidden="true" />
                  Fresh from the desk
                </p>
                <h2 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Latest news</h2>
              </div>
              <Link
                href="/latest-news"
                className="inline-flex items-center gap-1 text-sm font-semibold text-bright transition-colors hover:text-brand"
              >
                View all news
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
              {latestGrid.map((a, i) => (
                <NewsCard key={a.id} article={a} priority={i < 2} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Category sections with sidebar */}
      <div className="container-page mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-14">
          {categorySections.map(({ category, articles }) => {
            const [first, ...others] = articles;
            // One story: full-width horizontal lead. Multiple: featured card + compact list.
            if (others.length === 0) {
              return (
                <section key={category.id} aria-label={category.name}>
                  <SectionHeading title={category.name} href={`/category/${category.slug}`} />
                  <div className="home-panel overflow-hidden rounded-xl border border-border/70 p-4 sm:p-5">
                    <NewsCard article={first} variant="horizontal" size="lg" />
                  </div>
                </section>
              );
            }

            return (
              <section key={category.id} aria-label={category.name}>
                <SectionHeading title={category.name} href={`/category/${category.slug}`} />
                <div className="grid gap-6 sm:grid-cols-2">
                  <NewsCard article={first} />
                  <div className="home-panel divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70 px-4">
                    {others.map((a) => (
                      <NewsCard
                        key={a.id}
                        article={a}
                        variant="horizontal"
                        className="py-4 first:pt-3.5 last:pb-3.5"
                      />
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <NewsSidebar />
        </div>
      </div>

      <div className="container-page mt-10">
        <AdSlot position="home_mid" />
      </div>

      {liveEmbed && (
        <section className="container-page mt-12 sm:mt-16" aria-label="Live TV">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand">
                <Radio className="size-3.5" aria-hidden="true" />
                On air
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                {liveTitle}
              </h2>
            </div>
            <Link
              href="/live"
              className="inline-flex items-center gap-1 text-sm font-semibold text-bright hover:underline"
            >
              Open Live TV
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <LivePlayer
            videoId={liveEmbed.kind === "video" ? liveEmbed.id : null}
            channelId={liveEmbed.kind === "channel" ? liveEmbed.id : null}
            title={liveTitle}
          />
        </section>
      )}

      {/* Videos slider */}
      {homeVideos.length > 0 && (
        <section
          id="videos"
          className="relative mt-16 overflow-hidden border-y border-border/60 bg-gradient-to-br from-deep via-navy to-[#0a3a9a] py-11 text-white sm:py-14"
          aria-label="Videos"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(circle at 12% 20%, #ed101b 0%, transparent 34%), radial-gradient(circle at 88% 8%, #0755d9 0%, transparent 38%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <div className="container-page relative">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-0.5 text-xs font-bold uppercase tracking-[0.14em] text-brand">
                  <PlayCircle className="size-3.5" aria-hidden="true" />
                  Watch now
                </p>
                <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Latest videos</h2>
              </div>
              <Link
                href="/videos"
                className="inline-flex items-center gap-1 rounded-md bg-white/10 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                View all videos
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            <VideoSlider videos={homeVideos} />
          </div>
        </section>
      )}

      {/* Newsletter / advertise */}
      <section className="container-page py-12 sm:py-16" aria-label="Stay connected">
        <div className="grid gap-5 md:grid-cols-2">
          {settings?.newsletterenabled && (
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-deep via-navy to-[#0b2f7a] p-6 text-white shadow-[0_24px_50px_-30px_rgba(7,27,85,0.7)] sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-brand/25 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 left-8 size-40 rounded-full bg-bright/25 blur-3xl"
              />
              <h2 className="relative text-xl font-bold text-white sm:text-2xl">
                Get the headlines in your inbox
              </h2>
              <p className="relative mb-5 mt-2 text-sm text-white/80">
                Subscribe for top Telugu news from {siteName}.
              </p>
              <div className="relative">
                <NewsletterForm tone="dark" />
              </div>
            </div>
          )}
          <div
            className={`flex flex-col items-start justify-between gap-5 rounded-xl border border-border/80 bg-gradient-to-br from-white to-light p-6 shadow-[0_18px_40px_-30px_rgba(7,27,85,0.35)] sm:p-8 ${
              settings?.newsletterenabled ? "" : "md:col-span-2 md:flex-row md:items-center"
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-brand text-white shadow-[0_12px_24px_-12px_rgba(237,16,27,0.8)]">
                <Megaphone className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-bold sm:text-2xl">Advertise with F2F News</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Reach Telugu audiences with website, sponsored and video placements.
                </p>
              </div>
            </div>
            <Button asChild variant="brand" className="shrink-0">
              <Link href="/advertise-with-us">
                Advertise with us <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
