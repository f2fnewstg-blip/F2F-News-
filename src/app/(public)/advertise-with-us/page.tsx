import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Mail,
  Newspaper,
  Phone,
  Share2,
  Users,
  Video,
} from "lucide-react";
import { cachedSettings } from "@/lib/data";
import { BRAND } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";
import { AdvertiseForm } from "@/components/forms/advertise-form";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Advertise With Us",
  description:
    "Advertise with F2F News Channel - website banners, sponsored articles, video and social media promotions for Telugu audiences.",
  path: "/advertise-with-us",
});

const OPTIONS = [
  {
    icon: Globe,
    title: "Website banners",
    text: "High-visibility placements across homepage and article pages.",
  },
  {
    icon: Newspaper,
    title: "Sponsored articles",
    text: "Clearly labelled brand stories crafted for Telugu readers.",
  },
  {
    icon: Video,
    title: "Video promotions",
    text: "Feature your brand in channel video content and YouTube reach.",
  },
  {
    icon: Share2,
    title: "Social media",
    text: "Promotions across our social channels and community updates.",
  },
];

const BENEFITS = [
  "Reach Telugu audiences across Telangana and Andhra Pradesh",
  "Flexible packages for banners, content and video",
  "Clear labelling and brand-safe placements",
  "Dedicated follow-up from our advertising desk",
];

export default async function AdvertisePage() {
  const s = await cachedSettings();
  const name = s?.websitename || BRAND.name;
  const hasDirectContact = Boolean(s?.contactemail || s?.contactphone || s?.contactphonealt);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-deep via-navy to-[#0b2f7a] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 20%, #ed101b 0%, transparent 32%), radial-gradient(circle at 88% 0%, #0755d9 0%, transparent 34%)",
          }}
        />
        <div className="container-page relative py-11 sm:py-14">
          <Breadcrumb
            tone="dark"
            items={[{ label: "Advertise With Us", href: "/advertise-with-us" }]}
          />

          <div className="mt-8 grid items-end gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/60">
                Partnerships
              </p>
              <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
                Advertise with us
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Grow your brand with {name}. Tell us your goals and budget — we will suggest the
                right mix of website, sponsored, video and social placements.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm">
              <span className="inline-flex size-10 items-center justify-center rounded-lg bg-brand text-white">
                <Users className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/55">
                  Audience
                </p>
                <p className="text-sm font-semibold text-white">Telugu digital readers & viewers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-[linear-gradient(180deg,#f5f7fb_0%,#ffffff_28%,#ffffff_100%)]">
        <div className="container-page space-y-12 py-10 sm:py-14">
          <section aria-labelledby="options-heading">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                  What we offer
                </p>
                <h2 id="options-heading" className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">
                  Advertising options
                </h2>
              </div>
              <p className="max-w-md text-sm text-muted-foreground">
                Choose one format or combine packages for stronger campaign reach.
              </p>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {OPTIONS.map(({ icon: Icon, title, text }) => (
                <li
                  key={title}
                  className="rounded-xl border border-border/80 bg-white p-5 shadow-[0_12px_30px_-24px_rgba(7,27,85,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(7,27,85,0.5)]"
                >
                  <span className="mb-4 inline-flex size-11 items-center justify-center rounded-lg bg-navy text-white">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-bold text-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <section
              className="rounded-2xl border border-border/80 bg-white p-5 shadow-[0_22px_50px_-36px_rgba(7,27,85,0.5)] sm:p-7 lg:col-span-7"
              aria-label="Advertising enquiry form"
            >
              <div className="mb-6 border-b border-border pb-4">
                <h2 className="text-xl font-extrabold text-navy sm:text-2xl">Send an enquiry</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Share your brand details and campaign needs. Our team will respond with suitable
                  options.
                </p>
              </div>
              <AdvertiseForm />
            </section>

            <aside className="space-y-5 lg:col-span-5" aria-label="Advertising support">
              <div className="rounded-xl border border-border/80 bg-white p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Why us</p>
                <h2 className="mt-1 text-xl font-extrabold text-navy">Campaign benefits</h2>
                <ul className="mt-4 space-y-3">
                  {BENEFITS.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-body">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {hasDirectContact && (
                <div className="rounded-xl bg-navy p-5 text-white sm:p-6">
                  <h2 className="text-lg font-bold text-white">Prefer to talk?</h2>
                  <p className="mt-1.5 text-sm text-white/75">
                    Call or email the advertising desk for a quick discussion.
                  </p>
                  <ul className="mt-4 space-y-3 text-sm">
                    {s?.contactphone && (
                      <li className="flex items-start gap-2.5">
                        <Phone className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                            Channel
                          </p>
                          <a
                            href={`tel:${s.contactphone.replace(/\s+/g, "")}`}
                            className="font-medium hover:underline"
                          >
                            {s.contactphone}
                          </a>
                        </div>
                      </li>
                    )}
                    {s?.contactphonealt && (
                      <li className="flex items-start gap-2.5">
                        <Phone className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                            {s.contactphonealtlabel?.trim() || "Alternate"}
                          </p>
                          <a
                            href={`tel:${s.contactphonealt.replace(/\s+/g, "")}`}
                            className="font-medium hover:underline"
                          >
                            {s.contactphonealt}
                          </a>
                        </div>
                      </li>
                    )}
                    {s?.contactemail && (
                      <li className="flex items-start gap-2.5">
                        <Mail className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                            Email
                          </p>
                          <a
                            href={`mailto:${s.contactemail}`}
                            className="break-all font-medium hover:underline"
                          >
                            {s.contactemail}
                          </a>
                        </div>
                      </li>
                    )}
                  </ul>
                </div>
              )}

              <div className="rounded-xl border border-border/80 bg-light p-5">
                <h2 className="text-base font-bold text-navy">Have a general query?</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  For news tips or non-advertising messages, use the contact page.
                </p>
                <Link
                  href="/contact-us"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "mt-4 inline-flex justify-between gap-2 border-navy/20 text-navy hover:border-brand hover:text-brand",
                  )}
                >
                  Go to Contact Us
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
