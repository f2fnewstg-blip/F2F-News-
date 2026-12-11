import { cachedRssArticles, cachedSettings } from "@/lib/data";
import { absoluteUrl } from "@/lib/utils";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET() {
  const [settings, articles] = await Promise.all([cachedSettings(), cachedRssArticles(40)]);
  const siteName = settings?.websitename || "F2F News Channel";
  const description =
    settings?.seodefaultdescription || "Latest Telugu news from F2F News Channel.";
  const feedUrl = absoluteUrl("/rss.xml");

  const items = articles
    .map((article) => {
      const link = absoluteUrl(`/news/${article.slug}`);
      const pubDate = (article.publishedat ?? article.updatedat).toUTCString();
      return `
    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(article.category.name)}</category>
      <author>${escapeXml(article.author.name)}</author>
      <description>${escapeXml(article.excerpt || article.title)}</description>
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${escapeXml(absoluteUrl("/"))}</link>
    <description>${escapeXml(description)}</description>
    <language>te</language>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
