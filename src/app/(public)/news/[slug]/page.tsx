import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, Calendar, User } from "lucide-react";
import {
  cachedAdjacent,
  cachedArticle,
  cachedRedirect,
  cachedRelated,
  cachedSettings,
  cachedStaticArticleSlugs,
} from "@/lib/data";
import { articleCoverImage } from "@/lib/queries";
import { buildMetadata, newsArticleJsonLd } from "@/lib/seo";
import { absoluteUrl, formatDateTime } from "@/lib/utils";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AdSlot } from "@/components/ads/ad-slot";
import { ArticleContent } from "@/components/news/article-content";
import { ArticleShare } from "@/components/news/article-share";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { NewsCard } from "@/components/news/news-card";
import { NewsImage } from "@/components/news/news-image";
import { NewsSidebar } from "@/components/news/news-sidebar";
import { SectionHeading } from "@/components/news/section-heading";

/** Non-ASCII (Telugu) slugs arrive percent-encoded in params. */
function decodeSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function generateStaticParams() {
  const slugs = await cachedStaticArticleSlugs(20);
  // Cache Components requires at least one param; the placeholder simply renders the 404 state.
  return (slugs.length > 0 ? slugs : ["_"]).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/news/[slug]">): Promise<Metadata> {
  const slug = decodeSlug((await params).slug);
  const article = await cachedArticle(slug);

  if (!article) return { title: "Article not found", robots: { index: false, follow: false } };

  return buildMetadata({
    title: article.seotitle || article.title,
    absoluteTitle: Boolean(article.seotitle),
    description: article.metadescription || article.excerpt,
    path: `/news/${article.slug}`,
    canonical: article.canonicalurl,
    image: article.ogimage || articleCoverImage(article),
    imageAlt: article.imagealt || article.title,
    type: "article",
    publishedTime: article.publishedat,
    modifiedTime: article.updatedat,
    section: article.category.name,
    authors: [article.author.name],
  });
}

export default function ArticlePage({ params }: PageProps<"/news/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: Pick<PageProps<"/news/[slug]">, "params">) {
  const slug = decodeSlug((await params).slug);
  const article = await cachedArticle(slug);

  if (!article) {
    const newSlug = await cachedRedirect(slug);
    if (newSlug && newSlug !== slug) permanentRedirect(`/news/${newSlug}`);
    notFound();
  }

  const [settings, related, adjacent] = await Promise.all([
    cachedSettings(),
    cachedRelated(article.categoryid, article.id, 4),
    cachedAdjacent(article.publishedat, article.id),
  ]);

  const url = absoluteUrl(`/news/${article.slug}`);
  const published = article.publishedat ?? article.createdat;
  const edited = article.updatedat.getTime() - published.getTime() > 60 * 60 * 1000;
  const keywords = article.tags.map((t) => t.tag.name);

  return (
    <div className="container-page py-6 sm:py-8">
      <JsonLd
        data={newsArticleJsonLd(
          {
            title: article.title,
            slug: article.slug,
            description: article.metadescription || article.excerpt,
            image: article.ogimage || articleCoverImage(article),
            publishedAt: published,
            modifiedAt: article.updatedat,
            authorName: article.author.name,
            section: article.category.name,
            canonical: article.canonicalurl,
            keywords,
          },
          settings,
        )}
      />

      <Breadcrumb
        items={[
          { label: article.category.name, href: `/category/${article.category.slug}` },
          { label: article.title, href: `/news/${article.slug}` },
        ]}
      />

      <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="min-w-0">
          <header className="space-y-3">
            <Badge variant="brand" asChild>
              <Link href={`/category/${article.category.slug}`}>{article.category.name}</Link>
            </Badge>
            <h1 className="text-2xl font-extrabold leading-snug sm:text-4xl">{article.title}</h1>
            {article.excerpt && (
              <p className="text-lg text-muted-foreground">{article.excerpt}</p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-y py-3 text-sm text-muted-foreground">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5">
                  <User className="size-4" aria-hidden="true" />
                  <Link
                    href={`/author/${article.author.id}`}
                    className="font-semibold text-navy hover:text-bright hover:underline"
                  >
                    {article.author.name}
                  </Link>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-4" aria-hidden="true" />
                  <time dateTime={published.toISOString()}>{formatDateTime(published)}</time>
                </span>
                {edited && (
                  <span>
                    Updated{" "}
                    <time dateTime={article.updatedat.toISOString()}>
                      {formatDateTime(article.updatedat)}
                    </time>
                  </span>
                )}
              </p>
              <ArticleShare url={url} title={article.title} />
            </div>
          </header>

          {articleCoverImage(article) && (
            <figure className="mt-5">
              <NewsImage
                src={articleCoverImage(article)}
                alt={article.imagealt || article.title}
                sizes="(min-width: 1024px) 760px, 100vw"
                priority
                ratio="aspect-video"
              />
              {article.imagecaption && (
                <figcaption className="mt-2 text-sm text-muted-foreground">
                  {article.imagecaption}
                </figcaption>
              )}
            </figure>
          )}

          <ArticleContent html={article.content} className="mt-6" />

          {keywords.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
              {article.tags.map(({ tag }) => (
                <li key={tag.id ?? tag.slug}>
                  <Link href={`/tag/${tag.slug}`}>
                    <Badge variant="secondary" className="hover:bg-accent">
                      #{tag.name}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8">
            <AdSlot position="article_bottom" />
          </div>

          <div className="mt-8 border-t pt-4">
            <ArticleShare url={url} title={article.title} />
          </div>

          {(adjacent.prev || adjacent.next) && (
            <nav
              aria-label="More articles"
              className="mt-8 grid gap-3 sm:grid-cols-2"
            >
              {adjacent.prev ? (
                <Link
                  href={`/news/${adjacent.prev.slug}`}
                  rel="prev"
                  className="group rounded-lg border p-4 hover:bg-light"
                >
                  <span className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-brand">
                    <ArrowLeft className="size-3.5" aria-hidden="true" /> Previous
                  </span>
                  <span className="line-clamp-2-safe text-sm font-bold text-navy group-hover:text-bright">
                    {adjacent.prev.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {adjacent.next && (
                <Link
                  href={`/news/${adjacent.next.slug}`}
                  rel="next"
                  className="group rounded-lg border p-4 text-right hover:bg-light"
                >
                  <span className="mb-1 flex items-center justify-end gap-1 text-xs font-semibold uppercase tracking-wide text-brand">
                    Next <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="line-clamp-2-safe text-sm font-bold text-navy group-hover:text-bright">
                    {adjacent.next.title}
                  </span>
                </Link>
              )}
            </nav>
          )}

          {related.length > 0 && (
            <section className="mt-10" aria-label="Related news">
              <SectionHeading title="Related news" href={`/category/${article.category.slug}`} />
              <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
                {related.map((a) => (
                  <NewsCard key={a.id} article={a} />
                ))}
              </div>
            </section>
          )}
        </article>

        <NewsSidebar excludeId={article.id} />
      </div>
    </div>
  );
}

function ArticleSkeleton() {
  return (
    <div role="status" aria-label="Loading article" className="container-page py-8">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="aspect-video w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-2/3" />
        </div>
        <Skeleton className="hidden h-96 lg:block" />
      </div>
    </div>
  );
}
