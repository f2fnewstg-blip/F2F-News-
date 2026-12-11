import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Newspaper } from "lucide-react";
import { PAGE_SIZE } from "@/lib/constants";
import { cachedCategories, cachedPage, searchArticles } from "@/lib/data";
import { parsePage, parseQuery } from "@/lib/params";
import { buildMetadata } from "@/lib/seo";
import { SearchForm } from "@/components/forms/search-form";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { EmptyState } from "@/components/news/empty-state";
import { FeaturedStory } from "@/components/news/featured-story";
import { ListSkeleton } from "@/components/news/list-skeleton";
import { NewsCard } from "@/components/news/news-card";
import { NewsSidebar } from "@/components/news/news-sidebar";
import { Pagination } from "@/components/news/pagination";

export async function generateMetadata({
  searchParams,
}: PageProps<"/latest-news">): Promise<Metadata> {
  const sp = await searchParams;
  const q = parseQuery(sp.q);
  const page = parsePage(sp.page);
  return buildMetadata({
    title: q ? `Search: ${q}` : page > 1 ? `Latest News - Page ${page}` : "Latest News",
    description: "Latest Telugu news headlines from Telangana, Andhra Pradesh, India and the world.",
    path: "/latest-news",
    noindex: Boolean(q),
  });
}

export default async function LatestNewsPage({
  searchParams,
}: PageProps<"/latest-news">) {
  // Do not await searchParams here — that blocks prerender. Search/pagination stay in Suspense.
  const categories = await cachedCategories();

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
          <Suspense fallback={<HeroFallback />}>
            <HeroHeader searchParams={searchParams} />
          </Suspense>

          {categories.length > 0 && (
            <nav
              aria-label="Browse by category"
              className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-6"
            >
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-semibold text-white/85 transition hover:border-white/35 hover:bg-white/10 hover:text-white"
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </section>

      <div className="bg-[linear-gradient(180deg,#f5f7fb_0%,#ffffff_24%,#ffffff_100%)]">
        <div className="container-page py-10 sm:py-14">
          <Suspense fallback={<ListSkeleton count={PAGE_SIZE / 2} />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </>
  );
}

function HeroFallback() {
  return (
    <>
      <Breadcrumb tone="dark" items={[{ label: "Latest News", href: "/latest-news" }]} />
      <div className="mt-8 flex flex-col gap-8 lg:mt-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white/60">
            <Newspaper className="size-3.5 text-brand" aria-hidden="true" />
            Headlines
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Latest News
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            Fresh Telugu headlines from Telangana, Andhra Pradesh, national and world desks.
          </p>
        </div>
        <div className="h-11 w-full rounded-lg border border-white/15 bg-white/10 lg:max-w-sm" />
      </div>
    </>
  );
}

async function HeroHeader({
  searchParams,
}: Pick<PageProps<"/latest-news">, "searchParams">) {
  const q = parseQuery((await searchParams).q);

  return (
    <>
      <Breadcrumb
        tone="dark"
        items={
          q
            ? [
                { label: "Latest News", href: "/latest-news" },
                { label: `Search: ${q}` },
              ]
            : [{ label: "Latest News", href: "/latest-news" }]
        }
      />

      <div className="mt-8 flex flex-col gap-8 lg:mt-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white/60">
            <Newspaper className="size-3.5 text-brand" aria-hidden="true" />
            Headlines
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {q ? "Search results" : "Latest News"}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            {q
              ? `Showing articles matching “${q}”.`
              : "Fresh Telugu headlines from Telangana, Andhra Pradesh, national and world desks."}
          </p>
        </div>

        <SearchForm
          id="page-search"
          defaultValue={q}
          tone="dark"
          className="w-full lg:max-w-sm"
          placeholder="Search headlines…"
        />
      </div>
    </>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/latest-news">, "searchParams">) {
  const sp = await searchParams;
  const q = parseQuery(sp.q);
  const requested = parsePage(sp.page);

  const data = q
    ? await searchArticles(q, requested, PAGE_SIZE)
    : await cachedPage(requested, PAGE_SIZE);

  if (data.items.length === 0) {
    return (
      <EmptyState
        title={q ? "No results match your search" : "No news published yet"}
        description={
          q
            ? "Try a different keyword or browse the latest headlines."
            : "Fresh stories will appear here as soon as they are published."
        }
        actionHref={q || requested > 1 ? "/latest-news" : "/"}
        actionLabel={q || requested > 1 ? "View latest news" : "Back to home"}
      />
    );
  }

  const showFeatured = !q && data.page === 1;
  const featured = showFeatured ? data.items[0] : null;
  const gridItems = featured ? data.items.slice(1) : data.items;
  const topStories = featured ? gridItems.slice(0, 4) : [];
  const remaining = featured ? gridItems.slice(4) : gridItems;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              {q ? "Results" : "Newsroom"}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">
              {q ? `“${q}”` : data.page > 1 ? `Page ${data.page}` : "All headlines"}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {data.total} {data.total === 1 ? "article" : "articles"}
          </p>
        </div>

        {featured && (
          <section aria-label="Lead story" className="grid gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-8">
              <FeaturedStory article={featured} />
            </div>
            {topStories.length > 0 && (
              <div className="lg:col-span-4">
                <div className="flex h-full flex-col rounded-xl border border-border/80 bg-white p-4 shadow-[0_18px_40px_-34px_rgba(7,27,85,0.45)] sm:p-5">
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-brand">
                    Top stories
                  </p>
                  <ol className="divide-y divide-border/80">
                    {topStories.map((a, i) => (
                      <li key={a.id}>
                        <NewsCard
                          article={a}
                          variant="compact"
                          index={i}
                          className="py-3.5 first:pt-1 last:pb-1"
                        />
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </section>
        )}

        {remaining.length > 0 && (
          <section aria-label={featured ? "More headlines" : "Headlines"}>
            {featured && (
              <div className="mb-6 border-b border-border pb-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">More</p>
                <h3 className="mt-1 text-xl font-extrabold text-navy sm:text-2xl">
                  More headlines
                </h3>
              </div>
            )}
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
              {remaining.map((a, i) => (
                <NewsCard key={a.id} article={a} priority={!featured && i < 2} />
              ))}
            </div>
          </section>
        )}

        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          basePath="/latest-news"
          query={{ q }}
        />
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <NewsSidebar excludeId={featured?.id} />
      </div>
    </div>
  );
}
