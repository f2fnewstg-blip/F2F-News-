import Script from "next/script";
import { cachedSettings } from "@/lib/data";
import { PublicShell } from "@/components/layout/public-shell";
import { JsonLd } from "@/components/seo/json-ld";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";

const GA_ID = /^(G|UA|GT)-[A-Z0-9-]+$/i;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await cachedSettings();
  const gaId = settings?.googleanalyticsid?.trim();

  return (
    <PublicShell>
      <JsonLd data={[organizationJsonLd(settings), websiteJsonLd(settings)]} />
      {children}
      {gaId && GA_ID.test(gaId) && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}');`}
          </Script>
        </>
      )}
    </PublicShell>
  );
}
