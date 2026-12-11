import Link from "next/link";
import { cachedBanners } from "@/lib/data";
import type { AdPosition } from "@/lib/constants";
import { cn } from "@/lib/utils";

type AdSlotProps = {
  position: AdPosition;
  className?: string;
  /** Limit how many banners render in this slot. */
  limit?: number;
};

/**
 * Renders active CMS banners for a placement. Empty when none are scheduled.
 */
export async function AdSlot({ position, className, limit = 2 }: AdSlotProps) {
  const banners = (await cachedBanners(position)).slice(0, limit);
  if (banners.length === 0) return null;

  return (
    <aside className={cn("space-y-3", className)} aria-label="Advertisement">
      {banners.map((banner) => {
        const image = (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={banner.imageurl}
            alt={banner.name}
            className="mx-auto max-h-40 w-full rounded-md object-contain sm:max-h-48"
            loading="lazy"
          />
        );

        return banner.linkurl ? (
          <Link
            key={banner.id}
            href={banner.linkurl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="block overflow-hidden rounded-lg border border-border/70 bg-white p-2 transition hover:border-bright/40"
          >
            {image}
          </Link>
        ) : (
          <div
            key={banner.id}
            className="overflow-hidden rounded-lg border border-border/70 bg-white p-2"
          >
            {image}
          </div>
        );
      })}
    </aside>
  );
}
