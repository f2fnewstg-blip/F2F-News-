import Link from "next/link";
import { Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
  className,
}: {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-dashed bg-light px-6 py-12 text-center",
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-white text-navy shadow-sm">
        <Newspaper className="size-6" aria-hidden="true" />
      </span>
      <p className="text-base font-bold text-navy">{title}</p>
      {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
      {actionHref && actionLabel && (
        <Button asChild variant="default" size="sm">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
