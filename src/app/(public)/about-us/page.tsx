import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Flag, HeartHandshake, Mail, Phone, Scale } from "lucide-react";
import { cachedSettings } from "@/lib/data";
import { BRAND, LEADERSHIP, NEWSROOM_TEAM } from "@/lib/constants";
import { buildMetadata, organizationJsonLd } from "@/lib/seo";
import { ArticleContent } from "@/components/news/article-content";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { SocialLinks } from "@/components/layout/social-links";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "About Us",
  description:
    "Meet the leadership and newsroom team behind F2F News Channel — mission, vision and commitment to Telugu audiences.",
  path: "/about-us",
});

type Person = {
  name: string;
  role: string;
  image: string;
  bio?: string;
};

type Section = {
  key: string;
  heading: string;
  html?: string | null;
  icon: typeof Flag;
  accent: string;
};

function PersonCard({ person, priority = false }: { person: Person; priority?: boolean }) {
  return (
    <article className="overflow-hidden rounded-xl border border-border/80 bg-white shadow-[0_10px_30px_-24px_rgba(7,27,85,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(7,27,85,0.5)]">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#e8eef8]">
        <Image
          src={person.image}
          alt={person.name}
          fill
          sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw"
          className="object-cover object-[center_18%]"
          priority={priority}
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-deep/35 to-transparent" />
      </div>
      <div className="border-t border-border/70 px-4 py-4 text-center">
        <h3 className="text-[1.05rem] font-bold leading-snug text-navy">{person.name}</h3>
        <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand">
          {person.role}
        </p>
      </div>
    </article>
  );
}

export default async function AboutPage() {
  const s = await cachedSettings();
  const name = s?.websitename || BRAND.name;
  const tagline = s?.tagline || BRAND.tagline;
  const logo = s?.logo || BRAND.logo;
  const aboutHtml = s?.aboutcontent?.trim() || null;

  const pillars: Section[] = [
    {
      key: "mission",
      heading: "Mission",
      html: s?.missioncontent,
      icon: Flag,
      accent: "bg-brand/10 text-brand",
    },
    {
      key: "vision",
      heading: "Vision",
      html: s?.visioncontent,
      icon: Eye,
      accent: "bg-bright/10 text-bright",
    },
    {
      key: "values",
      heading: "Values",
      html: s?.valuescontent,
      icon: Scale,
      accent: "bg-navy/10 text-navy",
    },
    {
      key: "commitment",
      heading: "Commitment",
      html: s?.commitmentcontent,
      icon: HeartHandshake,
      accent: "bg-brand/10 text-brand",
    },
  ].filter((p) => p.html?.trim());

  const [ceo, ...directors] = LEADERSHIP;
  const hasSocial = Boolean(
    s?.facebookurl ||
      s?.instagramurl ||
      s?.twitterurl ||
      s?.youtubeurl ||
      s?.youtubchannelurl,
  );

  return (
    <>
      <JsonLd data={organizationJsonLd(s ?? undefined)} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-deep via-navy to-[#0b2f7a] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 20%, #ed101b 0%, transparent 32%), radial-gradient(circle at 88% 0%, #0755d9 0%, transparent 34%)",
          }}
        />
        <div className="container-page relative py-11 sm:py-14 lg:py-16">
          <Breadcrumb tone="dark" items={[{ label: "About Us", href: "/about-us" }]} />

          <div className="mt-8 grid items-end gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/60">About us</p>
              <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {name}
              </h1>
              {tagline && (
                <p className="mt-3 text-base font-semibold tracking-[0.14em] text-[#ff6b73] sm:text-lg">
                  {tagline}
                </p>
              )}
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                A Telugu newsroom built on facts, clarity and public trust — led by experienced
                directors and supported by reporters and technical staff on the ground.
              </p>
            </div>

            <div className="w-fit rounded-xl bg-white p-3 shadow-xl shadow-black/25">
              <Image
                src={logo}
                alt={name}
                width={148}
                height={148}
                className="h-16 w-auto object-contain sm:h-[72px]"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <div className="bg-[linear-gradient(180deg,#f5f7fb_0%,#ffffff_28%,#ffffff_100%)]">
        <div className="container-page space-y-16 py-12 sm:py-16">
          {/* CEO */}
          {ceo && (
            <section aria-labelledby="ceo-heading">
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Leadership</p>
                <h2 id="ceo-heading" className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">
                  Managing Director
                </h2>
              </div>

              <article className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_24px_60px_-40px_rgba(7,27,85,0.55)]">
                <div className="grid md:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)]">
                  <div className="relative aspect-[4/5] bg-[#e8eef8] md:aspect-auto md:min-h-[380px]">
                    <Image
                      src={ceo.image}
                      alt={ceo.name}
                      fill
                      sizes="(min-width: 768px) 320px, 100vw"
                      className="object-cover object-[center_15%]"
                      priority
                    />
                  </div>
                  <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                      {ceo.role}
                    </p>
                    <h3 className="mt-2 font-serif text-3xl font-bold text-navy sm:text-4xl">
                      {ceo.name}
                    </h3>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[1.05rem]">
                      {ceo.bio}
                    </p>

                    <div className="mt-7 flex flex-wrap gap-3">
                      {s?.contactphonealt && (
                        <a
                          href={`tel:${s.contactphonealt.replace(/\s+/g, "")}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-border bg-light px-3.5 py-2.5 text-sm font-semibold text-navy transition hover:border-bright hover:text-bright"
                        >
                          <Phone className="size-4 text-brand" aria-hidden />
                          {s.contactphonealt}
                        </a>
                      )}
                      {s?.contactemail && (
                        <a
                          href={`mailto:${s.contactemail}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-border bg-light px-3.5 py-2.5 text-sm font-semibold text-navy transition hover:border-bright hover:text-bright"
                        >
                          <Mail className="size-4 text-brand" aria-hidden />
                          {s.contactemail}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </section>
          )}

          {/* Directors */}
          {directors.length > 0 && (
            <section aria-labelledby="directors-heading">
              <div className="mb-7 flex items-end justify-between gap-4 border-b border-border pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Board</p>
                  <h2
                    id="directors-heading"
                    className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl"
                  >
                    Directors
                  </h2>
                </div>
                <p className="hidden max-w-sm text-right text-sm text-muted-foreground md:block">
                  Guiding strategy, partnerships and creative direction for the channel.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
                {directors.map((person, index) => (
                  <PersonCard key={person.name} person={person} priority={index < 2} />
                ))}
              </div>
            </section>
          )}

          {/* Newsroom */}
          {NEWSROOM_TEAM.length > 0 && (
            <section aria-labelledby="newsroom-heading">
              <div className="mb-7 flex items-end justify-between gap-4 border-b border-border pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                    Editorial desk
                  </p>
                  <h2
                    id="newsroom-heading"
                    className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl"
                  >
                    Newsroom team
                  </h2>
                </div>
                <p className="hidden max-w-sm text-right text-sm text-muted-foreground md:block">
                  Reporting and technical support from the ground.
                </p>
              </div>

              <div className="mx-auto grid max-w-3xl grid-cols-2 gap-4 md:gap-5">
                {NEWSROOM_TEAM.map((person) => (
                  <PersonCard key={person.name} person={person} />
                ))}
              </div>
            </section>
          )}

          {/* About + pillars + contact */}
          <section className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-10 lg:col-span-8">
              {aboutHtml && (
                <div>
                  <div className="mb-5 flex items-center gap-3">
                    <span className="h-8 w-1.5 rounded-full bg-brand" aria-hidden />
                    <h2 className="text-2xl font-extrabold text-navy">About {name}</h2>
                  </div>
                  <ArticleContent html={aboutHtml} className="max-w-none text-[1.05rem]" />
                </div>
              )}

              {pillars.length > 0 && (
                <div>
                  <div className="mb-5 border-b border-border pb-4">
                    <h2 className="text-2xl font-extrabold text-navy">What guides us</h2>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {pillars.map((pillar) => {
                      const Icon = pillar.icon;
                      return (
                        <article
                          key={pillar.key}
                          className="rounded-xl border border-border/80 bg-white p-5"
                        >
                          <div className="mb-3 flex items-center gap-3">
                            <span
                              className={cn(
                                "inline-flex size-9 items-center justify-center rounded-lg",
                                pillar.accent,
                              )}
                            >
                              <Icon className="size-4" aria-hidden />
                            </span>
                            <h3 className="text-base font-bold text-navy">{pillar.heading}</h3>
                          </div>
                          <ArticleContent
                            html={pillar.html!}
                            className="text-sm leading-relaxed text-muted-foreground [&_p:first-child]:mt-0"
                          />
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <aside className="space-y-4 lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-xl border border-border/80 bg-white p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-navy/50">
                  Stay connected
                </p>
                <h2 className="mt-2 text-xl font-bold text-navy">Follow {name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Official updates, video reports and channel news.
                </p>
                {hasSocial ? (
                  <div className="mt-4">
                    <SocialLinks
                      settings={s}
                      className="gap-2"
                      itemClassName="size-10 rounded-lg border border-border bg-light text-navy transition hover:border-brand hover:text-brand"
                    />
                  </div>
                ) : null}
              </div>

              <div className="rounded-xl bg-navy p-5 text-white sm:p-6">
                <h2 className="text-xl font-bold text-white">Contact the newsroom</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/75">
                  For news tips, feedback, partnerships or advertising.
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <Link
                    href="/contact-us"
                    className={cn(
                      buttonVariants({ variant: "brand", size: "lg" }),
                      "justify-between",
                    )}
                  >
                    Contact us
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <Link
                    href="/advertise-with-us"
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white",
                    )}
                  >
                    Advertise with us
                  </Link>
                </div>
              </div>
            </aside>
          </section>
        </div>
      </div>
    </>
  );
}
