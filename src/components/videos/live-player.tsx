"use client";

import { cn } from "@/lib/utils";

type LivePlayerProps = {
  videoId: string;
  title: string;
  className?: string;
  /** Autoplay muted for homepage embeds. */
  autoplay?: boolean;
};

/** Always-on YouTube embed for Live TV (no click-to-load). */
export function LivePlayer({ videoId, title, className, autoplay = true }: LivePlayerProps) {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  if (autoplay) {
    params.set("autoplay", "1");
    params.set("mute", "1");
  }

  return (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-xl bg-deep", className)}>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="absolute inset-0 size-full border-0"
      />
    </div>
  );
}
