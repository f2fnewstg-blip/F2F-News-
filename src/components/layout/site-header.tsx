import { Suspense } from "react";
import { NAV_LINKS } from "@/lib/constants";
import { SearchForm } from "@/components/forms/search-form";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks, NavList, type NavItem } from "@/components/layout/nav-links";
import { SiteLogo } from "@/components/layout/site-logo";
import { SocialLinks } from "@/components/layout/social-links";

type SiteHeaderProps = {
  settings: {
    websitename?: string | null;
    logo?: string | null;
    facebookurl?: string | null;
    instagramurl?: string | null;
    twitterurl?: string | null;
    youtubeurl?: string | null;
    youtubchannelurl?: string | null;
  } | null;
  categories: { name: string; slug: string }[];
};

export function SiteHeader({ settings, categories }: SiteHeaderProps) {
  const links: NavItem[] = NAV_LINKS.map(({ href, label }) => ({ href, label }));
  const categoryItems: NavItem[] = categories.map((c) => ({
    href: `/category/${c.slug}`,
    label: c.name,
  }));

  return (
    <header className="sticky top-0 z-40 border-b bg-white shadow-sm">
      <div className="container-page flex items-center justify-between gap-3 py-1.5">
        <SiteLogo src={settings?.logo} name={settings?.websitename} />

        <nav aria-label="Main" className="hidden lg:block">
          <Suspense fallback={<NavList items={links} variant="main" />}>
            <NavLinks items={links} variant="main" />
          </Suspense>
        </nav>

        <div className="flex items-center gap-2">
          <SearchForm id="header-search" className="hidden w-40 sm:block md:w-52 xl:w-64" />
          <MobileNav
            links={links}
            categories={categoryItems}
            search={<SearchForm id="mobile-search" className="w-full" />}
            social={
              <SocialLinks
                settings={settings}
                itemClassName="size-9 bg-light text-navy hover:bg-accent"
              />
            }
          />
        </div>
      </div>

      {categoryItems.length > 0 && (
        <div className="bg-navy">
          <nav
            aria-label="Categories"
            className="container-page scrollbar-none overflow-x-auto"
          >
            <Suspense fallback={<NavList items={categoryItems} variant="category" />}>
              <NavLinks items={categoryItems} variant="category" />
            </Suspense>
          </nav>
        </div>
      )}
    </header>
  );
}
