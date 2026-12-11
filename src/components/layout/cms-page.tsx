import Link from "next/link";
import { ArrowRight, FileText, Mail, Scale, Shield } from "lucide-react";
import { LEGAL_LINKS } from "@/lib/legal-content";
import { ArticleContent } from "@/components/news/article-content";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { EmptyState } from "@/components/news/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CmsSection = { heading?: string; html?: string | null };

const EYEBROW_ICON = {
  privacy: Shield,
  terms: Scale,
  disclaimer: FileText,
} as const;

function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0c00-\u0c7f\s-]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

/** Pull h2 titles from CMS HTML for an on-page contents rail. */
function extractHeadings(html: string) {
  const matches = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/gi)];
  return matches
    .map((match) => {
      const label = match[1].replace(/<[^>]+>/g, "").trim();
      if (!label) return null;
      return { label, id: slugifyHeading(label) };
    })
    .filter(Boolean) as { label: string; id: string }[];
}

/** Inject stable ids into h2 tags so the contents rail can jump to sections. */
function withHeadingIds(html: string, headings: { label: string; id: string }[]) {
  let index = 0;
  return html.replace(/<h2([^>]*)>/gi, (full, attrs: string) => {
    const heading = headings[index++];
    if (!heading) return full;
    if (/\sid=/i.test(attrs)) return full;
    return `<h2${attrs} id="${heading.id}">`;
  });
}

/** Shared layout for legal / CMS pages managed in settings (with polished defaults). */
export function CmsPage({
  title,
  path,
  intro,
  eyebrow = "Legal",
  kind = "privacy",
  updatedLabel = "Updated for readers of F2F News Channel",
  sections,
  children,
}: {
  title: string;
  path: string;
  intro?: string;
  eyebrow?: string;
  kind?: keyof typeof EYEBROW_ICON;
  updatedLabel?: string;
  sections: CmsSection[];
  children?: React.ReactNode;
}) {
  const filled = sections.filter((s) => s.html?.trim());
  const Icon = EYEBROW_ICON[kind];
  const primaryHtml = filled.map((s) => s.html!).join("\n");
  const headings = extractHeadings(primaryHtml);
  const preparedSections = filled.map((s) => ({
    ...s,
    html: s.html ? withHeadingIds(s.html, extractHeadings(s.html)) : s.html,
  }));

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
          <Breadcrumb tone="dark" items={[{ label: title, href: path }]} />

          <div className="mt-8 flex flex-col gap-8 lg:mt-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white/60">
                <Icon className="size-3.5 text-brand" aria-hidden="true" />
                {eyebrow}
              </p>
              <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {title}
              </h1>
              {intro && (
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                  {intro}
                </p>
              )}
              <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                {updatedLabel}
              </p>
            </div>

            <nav aria-label="Legal pages" className="flex flex-wrap gap-2 lg:max-w-sm lg:justify-end">
              {LEGAL_LINKS.map((item) => {
                const active = item.href === path;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-lg border px-3.5 py-2 text-sm font-semibold transition",
                      active
                        ? "border-white bg-white text-navy shadow-sm"
                        : "border-white/15 bg-white/5 text-white/85 hover:border-white/35 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </section>

      <div className="bg-[linear-gradient(180deg,#f5f7fb_0%,#ffffff_22%,#ffffff_100%)]">
        <div className="container-page py-10 sm:py-14">
          {preparedSections.length > 0 ? (
            <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
              {headings.length > 0 && (
                <aside className="hidden lg:block">
                  <div className="sticky top-28 rounded-2xl border border-border/80 bg-white p-5 shadow-[0_16px_40px_-32px_rgba(7,27,85,0.45)]">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                      On this page
                    </p>
                    <nav aria-label="Page contents" className="mt-4">
                      <ol className="space-y-1.5 border-l border-border pl-3">
                        {headings.map((heading) => (
                          <li key={heading.id}>
                            <a
                              href={`#${heading.id}`}
                              className="block py-1 text-sm font-medium leading-snug text-navy/70 transition hover:text-bright"
                            >
                              {heading.label}
                            </a>
                          </li>
                        ))}
                      </ol>
                    </nav>
                  </div>
                </aside>
              )}

              <div className={cn(headings.length === 0 && "mx-auto w-full max-w-3xl")}>
                <article className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_22px_50px_-36px_rgba(7,27,85,0.45)]">
                  <div className="border-b border-border/80 bg-light/70 px-5 py-4 sm:px-8 sm:py-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-navy/55">
                          Official policy
                        </p>
                        <p className="text-sm font-semibold text-navy">{title}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8 px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
                    {preparedSections.map((s, i) => (
                      <section key={s.heading ?? i}>
                        {s.heading && (
                          <h2 className="mb-3 text-xl font-bold text-navy sm:text-2xl">
                            {s.heading}
                          </h2>
                        )}
                        <ArticleContent html={s.html!} className="legal-body" />
                      </section>
                    ))}
                  </div>
                </article>

                {children}

                <div className="mt-8 overflow-hidden rounded-2xl border border-border/80 bg-navy p-5 text-white shadow-[0_22px_50px_-36px_rgba(7,27,85,0.55)] sm:p-7">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="max-w-xl">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white/55">
                        <Mail className="size-3.5 text-brand" aria-hidden="true" />
                        Need help
                      </p>
                      <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                        Questions about this policy?
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-white/75">
                        Contact the F2F News Channel team and we will point you to the right person.
                      </p>
                    </div>
                    <Link
                      href="/contact-us"
                      className={cn(
                        buttonVariants({ variant: "brand", size: "lg" }),
                        "shrink-0 justify-between gap-2",
                      )}
                    >
                      Contact our team
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl">
              <EmptyState
                title="This page is being updated"
                description="Our team is preparing this content. Please check back soon, or reach out if you need anything."
                actionHref="/contact-us"
                actionLabel="Contact us"
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
