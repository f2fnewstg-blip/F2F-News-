import Link from "next/link";
import { Clock } from "lucide-react";
import { articleCoverImage, type ArticleCard } from "@/lib/queries";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { NewsImage } from "@/components/news/news-image";

/** Lead story for the homepage / listing heroes: large cover image with headline overlay. */
export function FeaturedStory({ article }: { article: ArticleCard }) {
  return (
    <article className="group relative isolate overflow-hidden rounded-xl bg-deep shadow-[0_28px_60px_-32px_rgba(7,27,85,0.7)] ring-1 ring-navy/10">
      <Link href={`/news/${article.slug}`} className="block">
        <NewsImage
          src={articleCoverImage(article)}
          alt={article.imagealt || article.title}
          sizes="(min-width: 1024px) 760px, 100vw"
          priority
          ratio="aspect-[16/11] sm:aspect-[16/10] lg:aspect-[16/9]"
          rounded={false}
          className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-deep via-deep/55 to-deep/10"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brand/20 via-transparent to-transparent opacity-80 mix-blend-soft-light"
        />
        <div className="absolute inset-x-0 bottom-0 space-y-2.5 p-5 sm:p-7 lg:p-8">
          <Badge variant="brand" className="tracking-wide shadow-sm shadow-brand/30">
            {article.category.name}
          </Badge>
          <h2 className="line-clamp-3-safe font-serif text-2xl font-bold leading-snug text-white drop-shadow-sm sm:text-3xl lg:text-[2.15rem]">
            {article.title}
          </h2>
          {article.excerpt && (
            <p className="line-clamp-2-safe hidden max-w-2xl text-sm leading-relaxed text-white/85 sm:block">
              {article.excerpt}
            </p>
          )}
          {article.publishedat && (
            <time
              dateTime={article.publishedat.toISOString()}
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-white/70"
            >
              <Clock className="size-3.5" aria-hidden="true" />
              {formatDate(article.publishedat)}
            </time>
          )}
        </div>
      </Link>
    </article>
  );
}
