"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { NewsImage } from "@/components/news/news-image";

type YoutubeEmbedProps = {
  videoId: string;
  title: string;
  thumbnail?: string | null;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/**
 * Click-to-load YouTube player. Only the thumbnail is sent on first paint;
 * the iframe (and YouTube's JS) loads after the visitor presses play.
 */
export function YoutubeEmbed({
  videoId,
  title,
  thumbnail,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  className,
}: YoutubeEmbedProps) {
  const [active, setActive] = useState(false);

  return (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-md bg-deep", className)}>
      {active ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          aria-label={`Play video: ${title}`}
          className="group absolute inset-0 block size-full cursor-pointer"
        >
          <NewsImage
            src={thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt={title}
            sizes={sizes}
            priority={priority}
            rounded={false}
            ratio="h-full"
          />
          <span className="absolute inset-0 bg-deep/20 transition-colors group-hover:bg-deep/10" />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform group-hover:scale-110"
          >
            <Play className="size-6 translate-x-0.5 fill-current" />
          </span>
        </button>
      )}
    </div>
  );
}
