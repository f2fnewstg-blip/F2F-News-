"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/fetcher";
import { cn, formatDateTime } from "@/lib/utils";
import { StatusBadge } from "./status-badge";
import { DeleteButton } from "./delete-button";
import { btnPrimary, cardCls, inputCls, tdCls, thCls } from "./ui";

export type InquiryRow = {
  id: string;
  createdat: string;
  status: string;
  /** Main contact line, e.g. person name */
  name: string;
  /** Secondary line, e.g. company or subject */
  title: string;
  email: string;
  phone: string | null;
  message: string;
  details: { label: string; value: string }[];
};

const STATUSES = ["PENDING", "CONTACTED", "RESOLVED", "SPAM"] as const;

type Props = {
  kind: "contact" | "advertising";
  rows: InquiryRow[];
  basePath: string;
  status?: string;
  q?: string;
  counts: Record<string, number>;
  /** Footer slot (pagination) rendered inside the card. */
  children?: React.ReactNode;
};

export function InquiryTable({ kind, rows, basePath, status, q, counts, children }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const apiBase = kind === "contact" ? "/api/admin/inquiries" : "/api/admin/advertising-inquiries";
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  async function setStatus(id: string, next: string) {
    setBusy(id);
    try {
      await api(`${apiBase}/${id}`, { method: "PATCH", json: { status: next } });
      toast.success("Status updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setBusy(null);
    }
  }

  const tab = (value: string | undefined, label: string, count: number) => {
    const active = (status ?? "") === (value ?? "");
    const qs = new URLSearchParams();
    if (value) qs.set("status", value);
    if (q) qs.set("q", q);
    return (
      <Link
        key={label}
        href={qs.toString() ? `${basePath}?${qs}` : basePath}
        className={cn(
          "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
          active ? "bg-[#071B55] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
        )}
      >
        {label} <span className={active ? "text-white/70" : "text-slate-400"}>{count}</span>
      </Link>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tab(undefined, "All", total)}
          {STATUSES.map((s) => tab(s, s.charAt(0) + s.slice(1).toLowerCase(), counts[s] ?? 0))}
        </div>
        <form method="get" className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={q} placeholder="Search…" className={`${inputCls} w-56 pl-9`} aria-label="Search inquiries" />
          </div>
          <button type="submit" className={btnPrimary}>
            Search
          </button>
        </form>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="w-8" />
                <th className={thCls}>From</th>
                <th className={thCls}>{kind === "contact" ? "Subject" : "Company"}</th>
                <th className={thCls}>Received</th>
                <th className={thCls}>Status</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">
                    No inquiries found.
                  </td>
                </tr>
              )}
              {rows.map((r) => {
                const expanded = open === r.id;
                return (
                  <Fragment key={r.id}>
                    <tr className={cn("hover:bg-slate-50/60", r.status === "PENDING" && "bg-red-50/30")}>
                      <td className="pl-3">
                        <button type="button" aria-label={expanded ? "Collapse" : "Expand"} aria-expanded={expanded} onClick={() => setOpen(expanded ? null : r.id)} className="rounded p-1 text-slate-500 hover:bg-slate-100">
                          {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                        </button>
                      </td>
                      <td className={tdCls}>
                        <p className="font-semibold text-[#071B55]">{r.name}</p>
                        <a href={`mailto:${r.email}`} className="text-xs text-[#0755D9] hover:underline">
                          {r.email}
                        </a>
                      </td>
                      <td className={`${tdCls} max-w-xs`}>
                        <span className="line-clamp-1">{r.title}</span>
                      </td>
                      <td className={`${tdCls} whitespace-nowrap text-xs text-slate-500`}>{formatDateTime(r.createdat)}</td>
                      <td className={tdCls}>
                        <select
                          value={r.status}
                          disabled={busy === r.id}
                          onChange={(e) => setStatus(r.id, e.target.value)}
                          aria-label="Change status"
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.charAt(0) + s.slice(1).toLowerCase()}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className={`${tdCls} text-right`}>
                        <DeleteButton url={`${apiBase}/${r.id}`} label={`inquiry from ${r.name}`} />
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="bg-slate-50">
                        <td />
                        <td colSpan={5} className="space-y-3 px-4 py-4 text-sm">
                          <div className="flex items-center gap-2">
                            <StatusBadge status={r.status} />
                            {r.phone && (
                              <a href={`tel:${r.phone}`} className="text-[#0755D9] hover:underline">
                                {r.phone}
                              </a>
                            )}
                          </div>
                          {r.details.length > 0 && (
                            <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                              {r.details.map((d) => (
                                <div key={d.label} className="flex gap-2">
                                  <dt className="text-slate-500">{d.label}:</dt>
                                  <dd className="font-medium text-[#202536]">{d.value}</dd>
                                </div>
                              ))}
                            </dl>
                          )}
                          <p className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 text-[#202536]">{r.message}</p>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        {children}
      </div>
    </div>
  );
}
