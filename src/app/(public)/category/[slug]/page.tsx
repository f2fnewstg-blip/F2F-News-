import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DEFAULT_CATEGORIES, PAGE_SIZE } from "@/lib/constants";
import { cachedCategories, cachedPage } from "@/lib/data";
import { parsePage } from "@/lib/params";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { EmptyState } from "@/components/news/empty-state";
import { ListSkeleton } from "@/components/news/list-skeleton";
import { NewsCard } from "@/components/news/news-card";
import { NewsSidebar } from "@/components/news/news-sidebar";
import { Pagination } from "@/components/news/pagination";

function decodeSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function generateStaticParams() {
  const categories = await cachedCategories();
  const slugs = categories.length > 0 ? categories.map((c) => c.slug) : DEFAULT_CATEGORIES.map((c) => c.slug);
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/category/[slug]">): Promise<Metadata> {
  const slug = decodeSlug((await params).slug);
  const page = parsePage((await searchParams).page);
  const category = (await cachedCategories()).find((c) => c.slug === slug);

  if (!category) return { title: "Category not found", robots: { index: false, follow: false } };

  const baseTitle = category.seotitle || `${category.name} News`;
  return buildMetadata({
    title: page > 1 ? `${baseTitle} - Page ${page}` : baseTitle,
    absoluteTitle: Boolean(category.seotitle),
    description:
      category.metadescription ||
      category.description ||
      `Latest ${category.nameen || category.name} news and updates from F2F News Channel.`,
    path: page > 1 ? `/category/${category.slug}?page=${page}` : `/category/${category.slug}`,
    image: category.image,
  });
}

export default function CategoryPage(props: PageProps<"/category/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-8">
          <ListSkeleton />
        </div>
      }
    >
      <CategoryView params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CategoryView({
  params,
  searchParams,
}: Pick<PageProps<"/category/[slug]">, "params" | "searchParams">) {
  const slug = decodeSlug((await params).slug);
  const requested = parsePage((await searchParams).page);

  const category = (await cachedCategories()).find((c) => c.slug === slug);
  if (!category) notFound();

  const data = await cachedPage(requested, PAGE_SIZE, category.slug);

  return (
    <div className="container-page py-6 sm:py-8">
      <Breadcrumb
        items={[
          { label: "Categories", href: "/categories" },
          { label: category.name, href: `/category/${category.slug}` },
        ]}
      />

      <header className="mb-6 mt-5 border-l-4 border-brand pl-4">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{category.name}</h1>
        {category.nameen && <p className="text-sm text-muted-foreground">{category.nameen}</p>}
        {category.description && (
          <p className="mt-2 max-w-3xl text-muted-foreground">{category.description}</p>
        )}
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label={`${category.name} articles`}>
          {data.items.length > 0 ? (
            <>
              <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((a, i) => (
                  <NewsCard key={a.id} article={a} priority={i < 2} />
                ))}
              </div>
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                basePath={`/category/${category.slug}`}
              />
            </>
          ) : (
            <EmptyState
              title={`No ${category.nameen || category.name} stories yet`}
              description="New stories in this category will show up here as soon as they are published."
              actionHref={requested > 1 ? `/category/${category.slug}` : "/latest-news"}
              actionLabel={requested > 1 ? "Back to first page" : "View latest news"}
            />
          )}
        </section>
        <NewsSidebar />
      </div>
    </div>
  );
}
