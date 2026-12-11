import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "navy" | "red" | "blue" | "green" | "amber";

const TONES: Record<Tone, string> = {
  navy: "bg-[#071B55]/10 text-[#071B55]",
  red: "bg-[#ED101B]/10 text-[#ED101B]",
  blue: "bg-[#0755D9]/10 text-[#0755D9]",
  green: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
};

type Props = {
  label: string;
  value: number | string;
  icon: LucideIcon;
  href?: string;
  hint?: string;
  tone?: Tone;
};

export function StatsCard({ label, value, icon: Icon, href, hint, tone = "navy" }: Props) {
  const body = (
    <div
      className={cn(
        "flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition",
        href && "hover:border-[#071B55]/40 hover:shadow-md",
      )}
    >
      <div className={cn("flex size-12 shrink-0 items-center justify-center rounded-lg", TONES[tone])}>
        <Icon className="size-6" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-[#071B55]">{typeof value === "number" ? value.toLocaleString("en-IN") : value}</p>
        {hint && <p className="truncate text-xs text-slate-400">{hint}</p>}
      </div>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}
