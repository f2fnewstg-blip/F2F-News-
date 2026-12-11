import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import {
  ArrowRight,
  Mail,
  MapPin,
  Megaphone,
  Phone,
} from "lucide-react";
import { BRANCH_ADDRESS, BRAND, NAV_LINKS } from "@/lib/constants";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { SocialLinks } from "@/components/layout/social-links";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SiteFooterProps = {
  settings: {
    websitename?: string | null;
    tagline?: string | null;
    footertext?: string | null;
    contactemail?: string | null;
    contactphone?: string | null;
    contactphonealt?: string | null;
    contactphonealtlabel?: string | null;
    contactaddress?: string | null;
    newsletterenabled?: boolean | null;
    facebookurl?: string | null;
    instagramurl?: string | null;
    twitterurl?: string | null;
    youtubeurl?: string | null;
    youtubchannelurl?: string | null;
  } | null;
  categories: { name: string; slug: string }[];
};

const LEGAL_LINKS = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/disclaimer", label: "Disclaimer" },
];

/** Cached so the current year is computed at build/revalidate time, not per request. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const headingClass =
  "mb-5 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-brand";
const linkClass =
  "text-sm text-white/65 transition-colors duration-200 hover:text-white";

export function SiteFooter({ settings, categories }: SiteFooterProps) {
  const name = settings?.websitename || BRAND.name;
  const tagline = settings?.tagline || BRAND.tagline;
  const blurb =
    settings?.footertext ||
    "F2F News Channel brings clear, timely Telugu news for readers across Telangana, Andhra Pradesh and beyond.";
  const hasSocial = Boolean(
    settings?.facebookurl ||
      settings?.instagramurl ||
      settings?.twitterurl ||
      settings?.youtubeurl ||
      settings?.youtubchannelurl,
  );
  const address = settings?.contactaddress?.trim() || BRANCH_ADDRESS;
  const hasContact = Boolean(
    address ||
      settings?.contactphone ||
      settings?.contactphonealt ||
      settings?.contactemail,
  );
  const altPhoneLabel = settings?.contactphonealtlabel?.trim() || "Alternate";

  return (
    <footer className="relative mt-16 overflow-hidden bg-deep text-white">
      {/* Top brand rail */}
      <div
        aria-hidden
        className="h-1.5 w-full bg-gradient-to-r from-brand via-[#ff4d57] to-bright"
      />

      {/* Atmosphere */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 50% at 0% 0%, rgba(237,16,27,0.22), transparent 55%), radial-gradient(ellipse 60% 45% at 100% 10%, rgba(7,85,217,0.28), transparent 50%), radial-gradient(ellipse 50% 40% at 50% 100%, rgba(7,27,85,0.9), transparent 60%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "linear-gradient(to bottom, black, transparent 70%)",
        }}
      />

      {/* Advertise band */}
      <div className="relative border-b border-white/10">
        <div className="container-page flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-[0_12px_30px_-10px_rgba(237,16,27,0.85)]">
              <Megaphone className="size-5" aria-hidden />
            </span>
            <div className="max-w-xl">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-brand">
                Partner with us
              </p>
              <p className="mt-1 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Advertise with {name}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                Reach Telugu audiences with website, sponsored and video placements.
              </p>
            </div>
          </div>
          <Link
            href="/advertise-with-us"
            className={cn(
              buttonVariants({ variant: "brand", size: "lg" }),
              "shrink-0 gap-2 self-start shadow-[0_14px_28px_-12px_rgba(237,16,27,0.75)] sm:self-center",
            )}
          >
            Media enquiry
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>

      {/* Main grid */}
      <div className="container-page relative grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
        {/* Brand */}
        <div className="space-y-6 lg:col-span-4">
          <Link href="/" aria-label={`${name} - home`} className="inline-block">
            <span className="block overflow-hidden rounded-2xl bg-white p-3 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.55)] ring-1 ring-white/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-18px_rgba(237,16,27,0.35)]">
              <Image
                src={BRAND.logo}
                alt={name}
                width={180}
                height={72}
                sizes="180px"
                className="h-14 w-auto object-contain sm:h-16"
              />
            </span>
          </Link>

          <div>
            <p className="text-2xl font-extrabold tracking-tight text-white">{name}</p>
            {tagline && (
              <p className="mt-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand">
                <span aria-hidden className="h-px w-5 bg-brand" />
                {tagline}
                <span aria-hidden className="h-px w-5 bg-brand" />
              </p>
            )}
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-white/70">{blurb}</p>

          {hasSocial ? (
            <div>
              <p className="mb-3 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white/45">
                Follow us
              </p>
              <SocialLinks
                settings={settings}
                className="gap-2.5"
                itemClassName="size-11 rounded-xl border border-white/12 bg-white/[0.06] text-white backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-brand hover:shadow-[0_10px_24px_-12px_rgba(237,16,27,0.9)]"
              />
            </div>
          ) : null}
        </div>

        {/* Quick links */}
        <nav aria-label="Quick links" className="lg:col-span-2">
          <h2 className={headingClass}>Quick links</h2>
          <ul className="space-y-3">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(linkClass, "group inline-flex items-center gap-2.5")}
                >
                  <span
                    aria-hidden
                    className="h-px w-0 bg-brand transition-all duration-200 group-hover:w-4"
                  />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Categories */}
        <nav aria-label="Footer categories" className="lg:col-span-3">
          <h2 className={headingClass}>Categories</h2>
          {categories.length > 0 ? (
            <ul className="grid grid-cols-2 gap-x-5 gap-y-3">
              {categories.slice(0, 12).map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    className={cn(linkClass, "line-clamp-1 hover:text-brand")}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-white/50">Categories will appear here soon.</p>
          )}
        </nav>

        {/* Contact + newsletter */}
        <div className="space-y-6 lg:col-span-3">
          <div>
            <h2 className={headingClass}>Contact</h2>
            <ul className="space-y-4 text-sm text-white/70">
              <li className="flex gap-3">
                <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand ring-1 ring-brand/25">
                  <MapPin className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-white/45">
                    Mail branch · Ameerpet
                  </p>
                  <a
                    href={BRAND.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block leading-relaxed transition hover:text-white"
                  >
                    {address}
                  </a>
                  <a
                    href={BRAND.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-bright transition hover:text-white"
                  >
                    Open in Maps
                    <ArrowRight className="size-3" aria-hidden />
                  </a>
                </div>
              </li>
              {settings?.contactphone && (
                <li className="flex gap-3">
                  <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-brand ring-1 ring-white/10">
                    <Phone className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-white/45">
                      Channel
                    </p>
                    <a
                      href={`tel:${settings.contactphone.replace(/\s+/g, "")}`}
                      className="mt-0.5 block font-medium text-white/85 transition hover:text-white"
                    >
                      {settings.contactphone}
                    </a>
                  </div>
                </li>
              )}
              {settings?.contactphonealt && (
                <li className="flex gap-3">
                  <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-brand ring-1 ring-white/10">
                    <Phone className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-white/45">
                      {altPhoneLabel}
                    </p>
                    <a
                      href={`tel:${settings.contactphonealt.replace(/\s+/g, "")}`}
                      className="mt-0.5 block font-medium text-white/85 transition hover:text-white"
                    >
                      {settings.contactphonealt}
                    </a>
                  </div>
                </li>
              )}
              {settings?.contactemail && (
                <li className="flex gap-3">
                  <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-brand ring-1 ring-white/10">
                    <Mail className="size-4" aria-hidden />
                  </span>
                  <a
                    href={`mailto:${settings.contactemail}`}
                    className="break-all pt-2 font-medium text-white/85 transition hover:text-white"
                  >
                    {settings.contactemail}
                  </a>
                </li>
              )}
              {!hasContact && (
                <li>
                  <Link
                    href="/contact-us"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white",
                    )}
                  >
                    Contact our team
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {settings?.newsletterenabled && (
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-brand/25 blur-2xl"
              />
              <h3 className="relative text-base font-bold text-white">Newsletter</h3>
              <p className="relative mt-1 text-xs leading-relaxed text-white/55">
                Get top Telugu headlines in your inbox.
              </p>
              <div className="relative mt-3.5">
                <NewsletterForm tone="dark" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10 bg-black/25 backdrop-blur-sm">
        <div className="container-page flex flex-col gap-3 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear /> {name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center gap-x-1 gap-y-1">
            {LEGAL_LINKS.map((l, i) => (
              <li key={l.href} className="flex items-center">
                {i > 0 && (
                  <span aria-hidden className="mx-2.5 h-3 w-px bg-white/15" />
                )}
                <Link href={l.href} className="transition hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
