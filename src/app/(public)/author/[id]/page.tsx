import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { User } from "lucide-react";
import { PAGE_SIZE } from "@/lib/constants";
import { cachedAuthor, cachedAuthorPage } from "@/lib/data";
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
}: PageProps<"/author/[id]">): Promise<Metadata> {
  const id = (await params).id;
  const author = await cachedAuthor(id);
  if (!author) return { title: "Author not found", robots: { index: false, follow: false } };
  const page = parsePage((await searchParams).page);
  return buildMetadata({
    title: page > 1 ? `${author.name} - Page ${page}` : author.name,
    description: `Articles by ${author.name} on F2F News Channel.`,
    path: page > 1 ? `/author/${author.id}?page=${page}` : `/author/${author.id}`,
  });
}

export default function AuthorPage(props: PageProps<"/author/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-8 sm:py-10">
          <ListSkeleton count={6} />
        </div>
      }
    >
      <AuthorView params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function AuthorView({
  params,
  searchParams,
}: Pick<PageProps<"/author/[id]">, "params" | "searchParams">) {
  const id = (await params).id;
  const author = await cachedAuthor(id);
  if (!author) notFound();

  const page = parsePage((await searchParams).page);
  const result = await cachedAuthorPage(author.id, page, PAGE_SIZE);

  return (
    <div className="container-page py-8 sm:py-10">
      <Breadcrumb items={[{ label: author.name }]} />
      <header className="mt-6 flex items-start gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-light text-navy">
          {author.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={author.image} alt="" className="size-full object-cover" />
          ) : (
            <User className="size-7" aria-hidden="true" />
          )}
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Author</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            {author.name}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">Published work from the F2F newsroom.</p>
        </div>
      </header>

      <div className="mt-8">
        {result.items.length === 0 ? (
          <EmptyState
            className="mt-8"
            title="No published articles yet"
            description="This author has no live stories right now."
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
              basePath={`/author/${author.id}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
