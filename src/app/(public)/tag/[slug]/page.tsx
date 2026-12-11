import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PAGE_SIZE } from "@/lib/constants";
import { cachedTag, cachedTagPage } from "@/lib/data";
import { parsePage } from "@/lib/params";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { EmptyState } from "@/components/news/empty-state";
import { ListSkeleton } from "@/components/news/list-skeleton";
import { NewsCard } from "@/components/news/news-card";
import { Pagination } from "@/components/news/pagination";

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/tag/[slug]">): Promise<Metadata> {
  const slug = (await params).slug;
  const tag = await cachedTag(slug);
  if (!tag) return { title: "Tag not found", robots: { index: false, follow: false } };
  const page = parsePage((await searchParams).page);
  return buildMetadata({
    title: page > 1 ? `#${tag.name} - Page ${page}` : `#${tag.name}`,
    description: `Latest F2F News articles tagged ${tag.name}.`,
    path: page > 1 ? `/tag/${tag.slug}?page=${page}` : `/tag/${tag.slug}`,
  });
}

export default function TagPage(props: PageProps<"/tag/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-8 sm:py-10">
          <ListSkeleton count={6} />
        </div>
      }
    >
      <TagView params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function TagView({
  params,
  searchParams,
}: Pick<PageProps<"/tag/[slug]">, "params" | "searchParams">) {
  const slug = (await params).slug;
  const tag = await cachedTag(slug);
  if (!tag) notFound();

  const page = parsePage((await searchParams).page);
  const result = await cachedTagPage(tag.slug, page, PAGE_SIZE);

  return (
    <div className="container-page py-8 sm:py-10">
      <Breadcrumb items={[{ label: `#${tag.name}` }]} />
      <header className="mt-6 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Tag</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          #{tag.name}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Stories published under this topic.
        </p>
      </header>

      <div className="mt-8">
        {result.items.length === 0 ? (
          <EmptyState
            className="mt-8"
            title="No articles for this tag yet"
            description="Browse the latest headlines while more stories are published."
            actionHref="/latest-news"
            actionLabel="Latest news"
          />
        ) : (
          <div className="mt-8 space-y-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              basePath={`/tag/${tag.slug}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
