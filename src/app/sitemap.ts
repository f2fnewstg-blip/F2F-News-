import type { MetadataRoute } from "next";
import { cachedSitemapEntries } from "@/lib/data";
import { absoluteUrl } from "@/lib/utils";

const STATIC_PAGES: { path: string; priority: number; changeFrequency: "hourly" | "daily" | "weekly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "hourly" },
  { path: "/latest-news", priority: 0.9, changeFrequency: "hourly" },
  { path: "/categories", priority: 0.7, changeFrequency: "weekly" },
  { path: "/videos", priority: 0.7, changeFrequency: "daily" },
  { path: "/live", priority: 0.8, changeFrequency: "hourly" },
  { path: "/about-us", priority: 0.4, changeFrequency: "yearly" },
  { path: "/contact-us", priority: 0.4, changeFrequency: "yearly" },
  { path: "/advertise-with-us", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms-and-conditions", priority: 0.2, changeFrequency: "yearly" },
  { path: "/disclaimer", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { articles, categories } = await cachedSitemapEntries();

  return [
    ...STATIC_PAGES.map((p) => ({
      url: absoluteUrl(p.path),
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...categories.map((c) => ({
      url: absoluteUrl(`/category/${c.slug}`),
      lastModified: c.updatedat,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...articles.map((a) => ({
      url: absoluteUrl(`/news/${a.slug}`),
      lastModified: a.updatedat,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
