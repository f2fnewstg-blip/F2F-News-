import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

export type BreadcrumbItem = { label: string; href?: string };

/** Visual breadcrumb + BreadcrumbList structured data. "Home" is prepended. */
export function Breadcrumb({
  items,
  className,
  tone = "light",
}: {
  items: BreadcrumbItem[];
  className?: string;
  tone?: "light" | "dark";
}) {
  const trail = [{ label: "Home", href: "/" }, ...items];
  const dark = tone === "dark";

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className={cn(
          "text-sm",
          dark ? "text-white/70" : "text-muted-foreground",
          className,
        )}
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          {trail.map((item, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={`${item.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
                {i > 0 && <ChevronRight className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />}
                {last || !item.href ? (
                  <span
                    aria-current={last ? "page" : undefined}
                    className={cn(
                      "line-clamp-1 font-medium",
                      dark ? "text-white" : "text-navy",
                    )}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1 transition-colors",
                      dark ? "text-white/80 hover:text-white" : "hover:text-bright",
                    )}
                  >
                    {i === 0 && <Home className="size-3.5" aria-hidden="true" />}
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd
        data={breadcrumbJsonLd(
          trail.map((item) => ({ name: item.label, path: item.href ?? "/" })),
        )}
      />
    </>
  );
}
