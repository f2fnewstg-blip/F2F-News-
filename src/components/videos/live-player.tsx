"use client";

import { cn } from "@/lib/utils";

type LivePlayerProps = {
  /** 11-char YouTube video / live stream id */
  videoId?: string | null;
  /** UC… channel id — uses YouTube live_stream embed when no video id */
  channelId?: string | null;
  title: string;
  className?: string;
  /** Autoplay muted for homepage embeds. */
  autoplay?: boolean;
};

/** Always-on YouTube embed for Live TV (no click-to-load). */
export function LivePlayer({
  videoId,
  channelId,
  title,
  className,
  autoplay = true,
}: LivePlayerProps) {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  if (autoplay) {
    params.set("autoplay", "1");
    params.set("mute", "1");
  }

  let src: string | null = null;
  if (videoId) {
    src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
  } else if (channelId) {
    params.set("channel", channelId);
    src = `https://www.youtube-nocookie.com/embed/live_stream?${params.toString()}`;
  }

  if (!src) return null;

  return (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-xl bg-deep", className)}>
      <iframe
        src={src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="absolute inset-0 size-full border-0"
      />
    </div>
  );
}
