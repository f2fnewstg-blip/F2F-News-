import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock3, Mail, MapPin, Megaphone, Phone } from "lucide-react";
import { cachedSettings } from "@/lib/data";
import { BRAND } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/forms/contact-form";
import { SocialLinks } from "@/components/layout/social-links";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { WhatsappIcon } from "@/components/ui/social-icons";
import { buttonVariants } from "@/components/ui/button";
import { cn, phoneDigits, whatsappUrl } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Contact Us",
  description: "Contact the F2F News Channel team - news tips, feedback and general enquiries.",
  path: "/contact-us",
});

/** Only allow Google Maps embeds; anything else from settings is ignored. */
function safeMapUrl(url?: string | null) {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" &&
      (u.hostname === "www.google.com" || u.hostname === "maps.google.com") &&
      u.pathname.startsWith("/maps")
      ? u.toString()
      : null;
  } catch {
    return null;
  }
}

function DetailCard({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Phone;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 rounded-xl border border-border/80 bg-white p-4 shadow-[0_10px_28px_-24px_rgba(7,27,85,0.45)]">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-navy/55">{label}</p>
        <div className="mt-1 text-sm font-medium text-navy">{children}</div>
      </div>
    </div>
  );
}

export default async function ContactPage() {
  const s = await cachedSettings();
  const name = s?.websitename || BRAND.name;
  const map = safeMapUrl(s?.mapsembedurl);
  const hasDetails =
    s?.contactaddress || s?.contactphone || s?.contactphonealt || s?.contactemail;
  const altPhoneLabel = s?.contactphonealtlabel?.trim() || "Alternate phone";
  const hasSocial = Boolean(
    s?.facebookurl ||
      s?.instagramurl ||
      s?.twitterurl ||
      s?.youtubeurl ||
      s?.youtubchannelurl,
  );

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
          <Breadcrumb tone="dark" items={[{ label: "Contact Us", href: "/contact-us" }]} />

          <div className="mt-8 max-w-3xl lg:mt-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/60">Get in touch</p>
            <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Contact us
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
              News tips, feedback, partnerships or general queries — reach the {name} newsroom and
              our team will respond.
            </p>
          </div>
        </div>
      </section>

      <div className="bg-[linear-gradient(180deg,#f5f7fb_0%,#ffffff_30%,#ffffff_100%)]">
        <div className="container-page py-10 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <section
              className="rounded-2xl border border-border/80 bg-white p-5 shadow-[0_22px_50px_-36px_rgba(7,27,85,0.5)] sm:p-7 lg:col-span-7"
              aria-label="Contact form"
            >
              <div className="mb-6 border-b border-border pb-4">
                <h2 className="text-xl font-extrabold text-navy sm:text-2xl">Send a message</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Fill in the form below and we will get back to you as soon as possible.
                </p>
              </div>
              <ContactForm />
            </section>

            <aside className="space-y-5 lg:col-span-5" aria-label="Contact details">
              {hasDetails && (
                <div className="space-y-3">
                  <div className="mb-1">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                      Newsroom
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold text-navy">Direct contacts</h2>
                  </div>

                  {s?.contactaddress && (
                    <DetailCard icon={MapPin} label="Address">
                      <a
                        href={BRAND.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whitespace-pre-line font-normal leading-relaxed text-body transition hover:text-bright"
                      >
                        {s.contactaddress}
                      </a>
                      <a
                        href={BRAND.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-bright hover:underline"
                      >
                        <MapPin className="size-3.5" aria-hidden="true" />
                        Open in Google Maps
                      </a>
                    </DetailCard>
                  )}

                  {s?.contactphone && (
                    <DetailCard icon={Phone} label="Channel phone · Call">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`tel:${phoneDigits(s.contactphone)}`}
                          className="transition hover:text-bright"
                        >
                          {s.contactphone}
                        </a>
                        <a
                          href={`tel:${phoneDigits(s.contactphone)}`}
                          aria-label={`Call ${s.contactphone}`}
                          className="inline-flex items-center gap-1.5 rounded-md bg-brand px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-[#d40e18]"
                        >
                          <Phone className="size-3.5" aria-hidden="true" />
                          Call
                        </a>
                      </div>
                    </DetailCard>
                  )}

                  {s?.contactphonealt && (
                    <DetailCard icon={Phone} label={`${altPhoneLabel} · WhatsApp`}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{s.contactphonealt}</span>
                        <a
                          href={whatsappUrl(
                            s.contactphonealt,
                            "Hello, I contacted you from F2F News Channel website.",
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${s.contactphonealt}`}
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-[#1ebe57]"
                        >
                          <WhatsappIcon className="size-3.5" />
                          WhatsApp
                        </a>
                      </div>
                    </DetailCard>
                  )}

                  {s?.contactemail && (
                    <DetailCard icon={Mail} label="Email">
                      <a
                        href={`mailto:${s.contactemail}`}
                        className="break-all transition hover:text-bright"
                      >
                        {s.contactemail}
                      </a>
                    </DetailCard>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-border/80 bg-white p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Clock3 className="size-4 text-brand" aria-hidden="true" />
                  <h2 className="text-base font-bold text-navy">Response time</h2>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  We aim to reply to news tips and general enquiries within 1–2 working days.
                </p>
              </div>

              {hasSocial && (
                <div className="rounded-xl border border-border/80 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-navy/50">
                    Social
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-navy">Follow {name}</h2>
                  <div className="mt-4">
                    <SocialLinks
                      settings={s}
                      className="gap-2"
                      itemClassName="size-10 rounded-lg border border-border bg-light text-navy transition hover:border-brand hover:text-brand"
                    />
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-navy p-5 text-white">
                <Megaphone className="mb-2 size-5 text-brand" aria-hidden="true" />
                <h2 className="text-lg font-bold text-white">Advertise with us</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-white/75">
                  Looking for banner, sponsored or video placements? Tell us about your brand.
                </p>
                <Link
                  href="/advertise-with-us"
                  className={cn(
                    buttonVariants({ variant: "brand", size: "sm" }),
                    "mt-4 inline-flex justify-between gap-2",
                  )}
                >
                  Advertise enquiry
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              {map && (
                <div className="overflow-hidden rounded-xl border border-border/80 bg-white">
                  <iframe
                    src={map}
                    title="Map showing our location"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="aspect-[4/3] w-full border-0"
                    allowFullScreen
                  />
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
