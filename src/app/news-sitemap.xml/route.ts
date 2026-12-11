import { BRAND } from "@/lib/constants";
import { cachedNewsSitemapEntries, cachedSettings } from "@/lib/data";
import { absoluteUrl } from "@/lib/utils";

const escapeXml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** Google News sitemap: published articles from the last 2 days. */
export async function GET() {
  const [articles, settings] = await Promise.all([cachedNewsSitemapEntries(), cachedSettings()]);
  const publication = escapeXml(settings?.websitename || BRAND.name);

  const urls = articles
    .filter((a) => a.publishedat)
    .map(
      (a) => `  <url>
    <loc>${escapeXml(absoluteUrl(`/news/${a.slug}`))}</loc>
    <news:news>
      <news:publication>
        <news:name>${publication}</news:name>
        <news:language>te</news:language>
      </news:publication>
      <news:publication_date>${a.publishedat!.toISOString()}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
    </news:news>
  </url>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
