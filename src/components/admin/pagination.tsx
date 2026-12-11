import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { btnSecondary, btnSm } from "./ui";

type Props = {
  page: number;
  totalPages: number;
  total: number;
  basePath: string;
  /** Current filters; `page` is added automatically. */
  query?: Record<string, string | undefined>;
};

export function Pagination({ page, totalPages, total, basePath, query = {} }: Props) {
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
      <span>
        {total.toLocaleString("en-IN")} result{total === 1 ? "" : "s"} · Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className={`${btnSecondary} ${btnSm}`}>
            <ChevronLeft className="size-4" /> Prev
          </Link>
        ) : null}
        {page < totalPages ? (
          <Link href={href(page + 1)} className={`${btnSecondary} ${btnSm}`}>
            Next <ChevronRight className="size-4" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
