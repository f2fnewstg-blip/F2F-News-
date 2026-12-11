import { cn } from "@/lib/utils";

const TONES: Record<string, string> = {
  PUBLISHED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  DRAFT: "bg-slate-100 text-slate-700 ring-slate-500/20",
  SCHEDULED: "bg-blue-50 text-[#0755D9] ring-blue-600/20",
  ARCHIVED: "bg-amber-50 text-amber-700 ring-amber-600/20",
  PENDING: "bg-red-50 text-[#ED101B] ring-red-600/20",
  CONTACTED: "bg-blue-50 text-[#0755D9] ring-blue-600/20",
  RESOLVED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  SPAM: "bg-slate-100 text-slate-600 ring-slate-500/20",
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  INACTIVE: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export function StatusBadge({ status, label, className }: { status: string; label?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        TONES[status] ?? TONES.DRAFT,
        className,
      )}
    >
      {label ?? status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
