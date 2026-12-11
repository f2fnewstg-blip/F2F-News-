"use client";

import Link from "next/link";
import { useState } from "react";
import { Pause, Play } from "lucide-react";

export type TickerItem = { title: string; slug: string };

/**
 * Scrolling breaking-news strip. Pure CSS marquee (list rendered twice for a
 * seamless loop); pauses on hover/focus, has an explicit pause button and is
 * static + scrollable when the visitor prefers reduced motion.
 */
export function BreakingTicker({ items }: { items: TickerItem[] }) {
  const [paused, setPaused] = useState(false);
  if (items.length === 0) return null;

  // ~7s per headline keeps the speed comfortable regardless of count
  const duration = `${Math.max(items.length * 7, 20)}s`;

  const list = (hidden: boolean) => (
    <ul
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {items.map((item) => (
        <li key={`${hidden ? "b" : "a"}-${item.slug}`} className="flex items-center">
          <Link
            href={`/news/${item.slug}`}
            tabIndex={hidden ? -1 : undefined}
            className="whitespace-nowrap px-5 text-sm font-medium text-navy hover:text-brand"
          >
            {item.title}
          </Link>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Breaking news" className="border-b bg-white">
      <div className="container-page flex items-center gap-3">
        <span className="relative z-10 my-1.5 flex shrink-0 items-center gap-2 rounded bg-brand px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-white" />
          </span>
          Breaking
        </span>

        <div
          className="group relative min-w-0 flex-1 overflow-hidden motion-reduce:overflow-x-auto"
        >
          <div
            className="flex w-max animate-ticker group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none"
            style={
              {
                "--ticker-duration": duration,
                animationPlayState: paused ? "paused" : undefined,
              } as React.CSSProperties
            }
          >
            {list(false)}
            {list(true)}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Resume breaking news scroll" : "Pause breaking news scroll"}
          className="hidden size-8 shrink-0 items-center justify-center rounded text-navy hover:bg-light sm:inline-flex"
        >
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
        </button>
      </div>
    </section>
  );
}
