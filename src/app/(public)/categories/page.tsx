import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FolderOpen, Newspaper } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { cachedCategoriesDirectory, cachedSettings } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { EmptyState } from "@/components/news/empty-state";
import { NewsImage } from "@/components/news/news-image";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "News Categories",
  description:
    "Browse F2F News Channel by category - Telangana, Andhra Pradesh, National, Politics, Cinema, Sports and more.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const [settings, categories] = await Promise.all([
    cachedSettings(),
    cachedCategoriesDirectory(),
  ]);
  const siteName = settings?.websitename || BRAND.name;
  const totalStories = categories.reduce((sum, c) => sum + c._count.articles, 0);
  const [lead, ...rest] = categories;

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
          <Breadcrumb tone="dark" items={[{ label: "Categories", href: "/categories" }]} />

          <div className="mt-8 flex flex-col gap-8 lg:mt-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white/60">
                <FolderOpen className="size-3.5 text-brand" aria-hidden="true" />
                Browse
              </p>
              <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
                News categories
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                Explore {siteName} by desk — Telangana, Andhra Pradesh, national, politics, cinema,
                sports and more.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">
                  Desks
                </p>
                <p className="mt-1 text-2xl font-extrabold text-white">{categories.length}</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">
                  Stories
                </p>
                <p className="mt-1 text-2xl font-extrabold text-white">{totalStories}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-[linear-gradient(180deg,#f5f7fb_0%,#ffffff_24%,#ffffff_100%)]">
        <div className="container-page py-10 sm:py-14">
          {categories.length === 0 ? (
            <EmptyState
              title="No categories yet"
              description="Categories will appear here once they are added in the newsroom."
              actionHref="/latest-news"
              actionLabel="View latest news"
            />
          ) : (
            <div className="space-y-10">
              {lead && (
                <section aria-label="Featured category">
                  <div className="mb-5 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                        Start here
                      </p>
                      <h2 className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">
                        Featured desk
                      </h2>
                    </div>
                    <Link
                      href="/latest-news"
                      className="hidden items-center gap-1 text-sm font-semibold text-bright hover:underline sm:inline-flex"
                    >
                      All headlines
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <Link
                    href={`/category/${lead.slug}`}
                    className="group grid overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_24px_50px_-34px_rgba(7,27,85,0.45)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_60px_-30px_rgba(7,27,85,0.5)] lg:grid-cols-12"
                  >
                    <div className="relative min-h-[220px] overflow-hidden bg-navy lg:col-span-5 lg:min-h-[280px]">
                      {lead.image ? (
                        <NewsImage
                          src={lead.image}
                          alt={lead.name}
                          sizes="(min-width: 1024px) 40vw, 100vw"
                          ratio="h-full min-h-[220px] lg:min-h-[280px]"
                          rounded={false}
                          className="transition duration-700 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full min-h-[220px] items-center justify-center bg-gradient-to-br from-deep via-navy to-[#0a3a9a] lg:min-h-[280px]">
                          <span className="font-serif text-6xl font-bold text-white/25 sm:text-7xl">
                            {lead.name.slice(0, 1)}
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-deep/50 via-transparent to-transparent" />
                    </div>

                    <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-7 lg:p-10">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-brand/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
                          {lead.nameen || "Desk"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Newspaper className="size-3.5" aria-hidden="true" />
                          {lead._count.articles}{" "}
                          {lead._count.articles === 1 ? "story" : "stories"}
                        </span>
                      </div>
                      <h3 className="font-serif text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                        {lead.name}
                      </h3>
                      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {lead.description ||
                          `Latest ${lead.nameen || lead.name} coverage from ${siteName}.`}
                      </p>
                      <span
                        className={cn(
                          buttonVariants({ variant: "brand", size: "lg" }),
                          "mt-1 w-fit gap-2",
                        )}
                      >
                        Open {lead.name}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </section>
              )}

              {rest.length > 0 && (
                <section aria-label="All categories">
                  <div className="mb-5 border-b border-border/80 pb-4">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                      Directory
                    </p>
                    <h2 className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">
                      All desks
                    </h2>
                  </div>

                  <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {rest.map((category, index) => (
                      <li key={category.id}>
                        <Link
                          href={`/category/${category.slug}`}
                          className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/80 bg-white shadow-[0_14px_36px_-30px_rgba(7,27,85,0.4)] transition duration-300 hover:-translate-y-1 hover:border-bright/30 hover:shadow-[0_22px_44px_-28px_rgba(7,27,85,0.45)]"
                        >
                          <div className="relative aspect-[16/8] overflow-hidden bg-navy">
                            {category.image ? (
                              <NewsImage
                                src={category.image}
                                alt={category.name}
                                sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                                ratio="h-full"
                                rounded={false}
                                className="transition duration-700 group-hover:scale-[1.04]"
                              />
                            ) : (
                              <div
                                className={cn(
                                  "flex h-full items-end justify-between bg-gradient-to-br p-5",
                                  index % 3 === 0 && "from-deep via-navy to-[#0a3a9a]",
                                  index % 3 === 1 && "from-[#06143D] via-[#0a2f7a] to-navy",
                                  index % 3 === 2 && "from-navy via-[#0b2f7a] to-deep",
                                )}
                              >
                                <span className="font-serif text-4xl font-bold text-white/20">
                                  {String(index + 2).padStart(2, "0")}
                                </span>
                                <span className="rounded-md bg-white/10 px-2 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
                                  {category.nameen || "Desk"}
                                </span>
                              </div>
                            )}
                            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-deep/55 to-transparent" />
                          </div>

                          <div className="flex flex-1 flex-col gap-2 border-t border-border/70 p-5">
                            <div className="flex items-start justify-between gap-3">
                              <h3 className="text-xl font-extrabold leading-snug text-navy transition group-hover:text-bright">
                                {category.name}
                              </h3>
                              <span className="shrink-0 rounded-full bg-light px-2.5 py-1 text-xs font-semibold text-navy">
                                {category._count.articles}
                              </span>
                            </div>
                            {category.nameen && (
                              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                                {category.nameen}
                              </p>
                            )}
                            <p className="line-clamp-2-safe text-sm leading-relaxed text-muted-foreground">
                              {category.description ||
                                `Latest ${category.nameen || category.name} news from ${siteName}.`}
                            </p>
                            <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-bright">
                              Read stories
                              <ArrowRight
                                className="size-3.5 transition group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
