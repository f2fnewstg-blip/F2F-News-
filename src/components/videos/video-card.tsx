import { cn, formatDate, youtubeThumbnail } from "@/lib/utils";
import { YoutubeEmbed } from "@/components/videos/youtube-embed";

export type VideoCardData = {
  id: string;
  title: string;
  youtubeid: string;
  thumbnail: string | null;
  publishedat: Date;
  category?: { name: string; slug: string } | null;
};

type VideoCardProps = {
  video: VideoCardData;
  className?: string;
  /** Use on dark homepage video band */
  tone?: "light" | "dark";
};

/** Thumbnail card that swaps to the YouTube player on click (no iframe until then). */
export function VideoCard({ video, className, tone = "light" }: VideoCardProps) {
  const dark = tone === "dark";

  if (dark) {
    return (
      <article className={cn("flex gap-3 sm:flex-row lg:items-start", className)}>
        <div className="w-full shrink-0 sm:w-40 lg:w-44">
          <YoutubeEmbed
            videoId={video.youtubeid}
            title={video.title}
            thumbnail={video.thumbnail || youtubeThumbnail(video.youtubeid)}
            sizes="(min-width: 1024px) 176px, (min-width: 640px) 160px, 100vw"
          />
        </div>
        <div className="min-w-0 space-y-1 self-center">
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-white/65">
            {video.category && (
              <span className="font-semibold uppercase tracking-wide text-brand">
                {video.category.name}
              </span>
            )}
            <time dateTime={video.publishedat.toISOString()}>{formatDate(video.publishedat)}</time>
          </p>
          <h3 className="line-clamp-2-safe text-base font-bold leading-snug text-white">
            {video.title}
          </h3>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group overflow-hidden rounded-xl border border-border/80 bg-white shadow-[0_12px_30px_-24px_rgba(7,27,85,0.4)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(7,27,85,0.5)]",
        className,
      )}
    >
      <YoutubeEmbed
        videoId={video.youtubeid}
        title={video.title}
        thumbnail={video.thumbnail || youtubeThumbnail(video.youtubeid)}
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        className="rounded-none"
      />
      <div className="space-y-1.5 border-t border-border/70 p-4">
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          {video.category && (
            <span className="font-semibold uppercase tracking-wide text-brand">
              {video.category.name}
            </span>
          )}
          <time dateTime={video.publishedat.toISOString()}>{formatDate(video.publishedat)}</time>
        </p>
        <h3 className="line-clamp-2-safe text-base font-bold leading-snug text-navy group-hover:text-bright">
          {video.title}
        </h3>
      </div>
    </article>
  );
}
