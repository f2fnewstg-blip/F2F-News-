"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, formatDate, youtubeThumbnail } from "@/lib/utils";
import { YoutubeEmbed } from "@/components/videos/youtube-embed";
import type { VideoCardData } from "@/components/videos/video-card";

type VideoSliderProps = {
  videos: VideoCardData[];
  className?: string;
};

/**
 * Horizontal scroll-snap video carousel for the homepage.
 * Native overflow scrolling + prev/next controls — no extra libs.
 */
export function VideoSlider({ videos, className }: VideoSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [overflows, setOverflows] = useState(false);

  function updateNav() {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setOverflows(max > 8);
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < max - 8);
  }

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateNav();
    el.addEventListener("scroll", updateNav, { passive: true });
    const ro = new ResizeObserver(updateNav);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateNav);
      ro.disconnect();
    };
  }, [videos.length]);

  function scrollByPage(dir: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.max(el.clientWidth * 0.85, 280);
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  }

  if (videos.length === 0) return null;

  return (
    <div className={cn("relative", className)}>
      {overflows && (
        <div className="mb-4 flex justify-end gap-2">
          <button
            type="button"
            aria-label="Previous videos"
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next videos"
            disabled={!canNext}
            onClick={() => scrollByPage(1)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        ref={trackRef}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scroll-smooth [scrollbar-width:none] sm:-mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {videos.map((video, i) => (
          <article
            key={`${video.id}-${i}`}
            className="w-[min(85vw,320px)] shrink-0 snap-start overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] sm:w-[300px] lg:w-[320px]"
          >
            <YoutubeEmbed
              videoId={video.youtubeid}
              title={video.title}
              thumbnail={video.thumbnail || youtubeThumbnail(video.youtubeid)}
              sizes="320px"
              priority={i < 2}
              className="rounded-none"
            />
            <div className="space-y-1.5 border-t border-white/10 p-4">
              <p className="flex flex-wrap items-center gap-x-2 text-xs text-white/60">
                {video.category && (
                  <span className="font-semibold uppercase tracking-wide text-brand">
                    {video.category.name}
                  </span>
                )}
                <time dateTime={video.publishedat.toISOString()}>
                  {formatDate(video.publishedat)}
                </time>
              </p>
              <h3 className="line-clamp-2-safe text-base font-bold leading-snug text-white">
                {video.title}
              </h3>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
