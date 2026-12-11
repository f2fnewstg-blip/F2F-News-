import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

type SiteInfo = {
  websitename?: string | null;
  tagline?: string | null;
  logo?: string | null;
  contactemail?: string | null;
  contactphone?: string | null;
  facebookurl?: string | null;
  instagramurl?: string | null;
  twitterurl?: string | null;
  youtubeurl?: string | null;
  youtubchannelurl?: string | null;
} | null | undefined;

export const DEFAULT_DESCRIPTION =
  "F2F News Channel - Latest Telugu news from Telangana, Andhra Pradesh and beyond.";

export function toAbsoluteImage(src?: string | null) {
  if (!src) return absoluteUrl(BRAND.logo);
  return /^https?:\/\//i.test(src) ? src : absoluteUrl(src);
}

function socialLinks(site: SiteInfo) {
  return [
    site?.facebookurl,
    site?.instagramurl,
    site?.twitterurl,
    site?.youtubchannelurl || site?.youtubeurl,
  ].filter((v): v is string => Boolean(v));
}

export type BuildMetadataInput = {
  title?: string | null;
  description?: string | null;
  /** Path starting with "/" - used for canonical + og:url */
  path?: string;
  /** Overrides the canonical URL (e.g. article.canonicalurl) */
  canonical?: string | null;
  image?: string | null;
  imageAlt?: string | null;
  type?: "website" | "article";
  publishedTime?: Date | string | null;
  modifiedTime?: Date | string | null;
  section?: string | null;
  authors?: string[];
  noindex?: boolean;
  /** Use `title` as-is, skipping the "%s | Site name" template (e.g. editor-written SEO titles) */
  absoluteTitle?: boolean;
};

const iso = (d?: Date | string | null) =>
  d ? (typeof d === "string" ? d : d.toISOString()) : undefined;

export function buildMetadata({
  title,
  description,
  path = "/",
  canonical,
  image,
  imageAlt,
  type = "website",
  publishedTime,
  modifiedTime,
  section,
  authors,
  noindex = false,
  absoluteTitle = false,
}: BuildMetadataInput = {}): Metadata {
  const url = canonical || absoluteUrl(path);
  const desc = description || DEFAULT_DESCRIPTION;
  const img = toAbsoluteImage(image);

  return {
    ...(title ? { title: absoluteTitle ? { absolute: title } : title } : {}),
    description: desc,
    alternates: { canonical: url },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      type,
      url,
      siteName: BRAND.name,
      locale: "te_IN",
      title: title ?? BRAND.name,
      description: desc,
      images: [{ url: img, alt: imageAlt || title || BRAND.name }],
      ...(type === "article"
        ? {
            publishedTime: iso(publishedTime),
            modifiedTime: iso(modifiedTime),
            section: section ?? undefined,
            authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: title ?? BRAND.name,
      description: desc,
      images: [img],
    },
  };
}

/* ------------------------------ JSON-LD ------------------------------ */

export function organizationJsonLd(site?: SiteInfo) {
  const name = site?.websitename || BRAND.name;
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    "@id": `${absoluteUrl()}/#organization`,
    name,
    url: absoluteUrl(),
    logo: {
      "@type": "ImageObject",
      url: toAbsoluteImage(site?.logo || BRAND.logo),
    },
    slogan: site?.tagline || BRAND.tagline,
    sameAs: socialLinks(site),
    ...(site?.contactemail || site?.contactphone
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            ...(site?.contactemail ? { email: site.contactemail } : {}),
            ...(site?.contactphone ? { telephone: site.contactphone } : {}),
          },
        }
      : {}),
  };
}

export function websiteJsonLd(site?: SiteInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${absoluteUrl()}/#website`,
    url: absoluteUrl(),
    name: site?.websitename || BRAND.name,
    inLanguage: "te-IN",
    publisher: { "@id": `${absoluteUrl()}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("/latest-news")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export type NewsArticleJsonLdInput = {
  title: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  publishedAt?: Date | string | null;
  modifiedAt?: Date | string | null;
  authorName?: string | null;
  section?: string | null;
  canonical?: string | null;
  keywords?: string[];
};

export function newsArticleJsonLd(a: NewsArticleJsonLdInput, site?: SiteInfo) {
  const url = a.canonical || absoluteUrl(`/news/${a.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: a.title.slice(0, 110),
    description: a.description || undefined,
    image: [toAbsoluteImage(a.image)],
    datePublished: iso(a.publishedAt),
    dateModified: iso(a.modifiedAt ?? a.publishedAt),
    inLanguage: "te-IN",
    articleSection: a.section || undefined,
    keywords: a.keywords?.length ? a.keywords.join(", ") : undefined,
    author: {
      "@type": "Person",
      name: a.authorName || site?.websitename || BRAND.name,
    },
    publisher: {
      "@type": "NewsMediaOrganization",
      name: site?.websitename || BRAND.name,
      logo: { "@type": "ImageObject", url: toAbsoluteImage(site?.logo || BRAND.logo) },
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
