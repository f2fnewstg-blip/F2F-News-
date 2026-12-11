import Link from "next/link";
import { Clock } from "lucide-react";
import { articleCoverImage, type ArticleCard } from "@/lib/queries";
import { cn, formatDate } from "@/lib/utils";
import { NewsImage } from "@/components/news/news-image";

type NewsCardProps = {
  article: ArticleCard;
  /** vertical: image on top; horizontal: thumbnail left; compact: numbered text list */
  variant?: "vertical" | "horizontal" | "compact";
  /** horizontal only — lg uses a wider lead image for single-story sections */
  size?: "md" | "lg";
  /** horizontal / vertical — hide excerpt for denser rails */
  showExcerpt?: boolean;
  index?: number;
  priority?: boolean;
  className?: string;
};

function Meta({ article }: { article: ArticleCard }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
      <span className="font-semibold uppercase tracking-wide text-brand">{article.category.name}</span>
      {article.publishedat && (
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" aria-hidden="true" />
          <time dateTime={article.publishedat.toISOString()}>
            {formatDate(article.publishedat)}
          </time>
        </span>
      )}
    </p>
  );
}

export function NewsCard({
  article,
  variant = "vertical",
  size = "md",
  showExcerpt = true,
  index,
  priority = false,
  className,
}: NewsCardProps) {
  const href = `/news/${article.slug}`;

  if (variant === "compact") {
    return (
      <article className={cn("group flex gap-3", className)}>
        {typeof index === "number" && (
          <span
            aria-hidden="true"
            className="w-7 shrink-0 pt-0.5 text-2xl font-extrabold leading-none tabular-nums text-brand/75"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-semibold leading-snug text-navy transition-colors group-hover:text-bright sm:text-[0.95rem]">
            <Link href={href} className="line-clamp-3-safe">
              {article.title}
            </Link>
          </h3>
          <Meta article={article} />
        </div>
      </article>
    );
  }

  if (variant === "horizontal") {
    const lead = size === "lg";
    return (
      <article className={cn("group flex gap-3 sm:gap-5", className)}>
        <Link
          href={href}
          className={cn(
            "block shrink-0 overflow-hidden rounded-lg ring-1 ring-navy/5",
            lead ? "w-36 sm:w-52 md:w-60" : "w-28 sm:w-36",
          )}
          tabIndex={-1}
          aria-hidden="true"
        >
          <NewsImage
            src={articleCoverImage(article)}
            alt={article.imagealt || article.title}
            sizes={lead ? "(min-width: 768px) 240px, (min-width: 640px) 208px, 144px" : "(min-width: 640px) 144px, 112px"}
            ratio="aspect-[4/3]"
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="min-w-0 flex-1 space-y-1.5 self-center">
          <Meta article={article} />
          <h3
            className={cn(
              "font-bold leading-snug text-navy transition-colors group-hover:text-bright",
              lead ? "text-lg sm:text-xl" : "text-base",
            )}
          >
            <Link href={href} className="line-clamp-3-safe">
              {article.title}
            </Link>
          </h3>
          {showExcerpt && article.excerpt && (
            <p
              className={cn(
                "line-clamp-2-safe text-sm leading-relaxed text-muted-foreground",
                lead ? "block" : "hidden sm:block",
              )}
            >
              {article.excerpt}
            </p>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group flex flex-col gap-3", className)}>
      <Link
        href={href}
        className="block overflow-hidden rounded-lg shadow-[0_14px_30px_-24px_rgba(7,27,85,0.55)] ring-1 ring-navy/5 transition-[box-shadow,transform] duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_22px_40px_-22px_rgba(7,27,85,0.45)]"
        tabIndex={-1}
        aria-hidden="true"
      >
        <NewsImage
          src={articleCoverImage(article)}
          alt={article.imagealt || article.title}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </Link>
      <div className="space-y-1.5">
        <Meta article={article} />
        <h3 className="text-base font-bold leading-snug text-navy transition-colors group-hover:text-bright sm:text-[1.05rem]">
          <Link href={href} className="line-clamp-3-safe">
            {article.title}
          </Link>
        </h3>
        {showExcerpt && article.excerpt && (
          <p className="line-clamp-2-safe text-sm leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>
        )}
      </div>
    </article>
  );
}
