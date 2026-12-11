import Link from "next/link";
import { Megaphone } from "lucide-react";
import { cachedLatest, cachedPopular, cachedTrending } from "@/lib/data";
import { AdSlot } from "@/components/ads/ad-slot";
import { Button } from "@/components/ui/button";
import { NewsCard } from "@/components/news/news-card";
import { SectionHeading } from "@/components/news/section-heading";

/**
 * Shared right-rail: trending (falls back to most-read), latest and an
 * advertising call-to-action. Data comes from the cached layer.
 */
export async function NewsSidebar({ excludeId }: { excludeId?: string }) {
  const [trending, popular, latest] = await Promise.all([
    cachedTrending(6),
    cachedPopular(6),
    cachedLatest(8),
  ]);

  const hot = (trending.length > 0 ? trending : popular)
    .filter((a) => a.id !== excludeId)
    .slice(0, 5);
  const hotIds = new Set(hot.map((a) => a.id));
  const fresh = latest.filter((a) => a.id !== excludeId && !hotIds.has(a.id)).slice(0, 5);

  return (
    <aside className="space-y-6" aria-label="Sidebar">
      {hot.length > 0 && (
        <section className="rounded-lg border border-border/80 bg-white p-4">
          <SectionHeading
            as="h2"
            title={trending.length > 0 ? "Trending" : "Most read"}
            className="mb-2"
          />
          <div className="divide-y divide-border/80">
            {hot.map((a, i) => (
              <NewsCard key={a.id} article={a} variant="compact" index={i} className="py-3" />
            ))}
          </div>
        </section>
      )}

      {fresh.length > 0 && (
        <section className="rounded-lg border border-border/80 bg-white p-4">
          <SectionHeading title="Latest" href="/latest-news" className="mb-2" />
          <div className="divide-y divide-border/80">
            {fresh.map((a) => (
              <NewsCard
                key={a.id}
                article={a}
                variant="horizontal"
                className="py-3 [&_p.line-clamp-2-safe]:hidden"
              />
            ))}
          </div>
        </section>
      )}

      <AdSlot position="sidebar" />

      <section className="relative overflow-hidden rounded-lg bg-navy p-5 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -right-6 size-28 rounded-full bg-brand/30 blur-2xl"
        />
        <Megaphone className="relative mb-2 size-6 text-brand" aria-hidden="true" />
        <h2 className="relative text-lg font-bold text-white">Advertise with us</h2>
        <p className="relative mt-1 text-sm text-white/80">
          Reach Telugu readers with banner, sponsored and video promotions.
        </p>
        <Button asChild variant="brand" size="sm" className="relative mt-4">
          <Link href="/advertise-with-us">Get in touch</Link>
        </Button>
      </section>
    </aside>
  );
}
