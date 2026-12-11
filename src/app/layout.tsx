import type { Metadata, Viewport } from "next";
import { Noto_Sans_Telugu, Source_Serif_4 } from "next/font/google";
import { BRAND } from "@/lib/constants";
import { cachedSettings } from "@/lib/data";
import { DEFAULT_DESCRIPTION } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";
import "./globals.css";

const notoTelugu = Noto_Sans_Telugu({
  variable: "--font-telugu",
  subsets: ["telugu", "latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-serif-latin",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: BRAND.colors.navy,
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await cachedSettings();
  const name = settings?.websitename || BRAND.name;
  const title = settings?.seodefaulttitle || `${name} | Telugu News`;
  const description = settings?.seodefaultdescription || DEFAULT_DESCRIPTION;

  return {
    metadataBase: new URL(absoluteUrl()),
    title: { default: title, template: `%s | ${name}` },
    description,
    applicationName: name,
    alternates: {
      canonical: "/",
      types: { "application/rss+xml": [{ url: "/rss.xml", title: `${name} RSS` }] },
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon", type: "image/png", sizes: "32x32" },
      ],
      apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }],
      shortcut: settings?.favicon || BRAND.favicon,
    },
    openGraph: {
      type: "website",
      siteName: name,
      locale: "te_IN",
      title,
      description,
      images: [{ url: BRAND.logo, alt: name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [BRAND.logo] },
    verification: settings?.googlesearchconsole
      ? { google: settings.googlesearchconsole }
      : undefined,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="te" className={`${notoTelugu.variable} ${sourceSerif.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
