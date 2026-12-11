import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  href,
  linkLabel = "View all",
  as: Tag = "h2",
  className,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-6 flex items-end justify-between gap-3 border-b border-border/80 pb-0",
        className,
      )}
    >
      <Tag className="-mb-px border-b-[3px] border-brand pb-2.5 text-lg font-extrabold tracking-tight text-navy sm:text-xl">
        {title}
      </Tag>
      {href && (
        <Link
          href={href}
          className="mb-2.5 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold text-bright transition-colors hover:bg-accent hover:text-brand"
        >
          {linkLabel}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
