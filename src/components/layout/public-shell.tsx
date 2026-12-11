import { cachedBreaking, cachedCategories, cachedSettings } from "@/lib/data";
import { AdSlot } from "@/components/ads/ad-slot";
import { BreakingTicker } from "@/components/layout/breaking-ticker";
import { FloatingContact } from "@/components/layout/floating-contact";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TopBar } from "@/components/layout/top-bar";

/**
 * Public site chrome. All data is read through the cached layer, so the shell
 * is part of the prerendered output and shared by every public page.
 */
export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [settings, categories, breaking] = await Promise.all([
    cachedSettings(),
    cachedCategories(),
    cachedBreaking(8),
  ]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <TopBar settings={settings} />
      <SiteHeader settings={settings} categories={categories} />
      <BreakingTicker items={breaking.map(({ title, slug }) => ({ title, slug }))} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <div className="container-page py-6">
        <AdSlot position="footer" />
      </div>
      <SiteFooter settings={settings} categories={categories} />
      <FloatingContact
        callPhone={settings?.contactphone}
        whatsappPhone={settings?.contactphonealt || settings?.contactphone}
      />
    </>
  );
}
