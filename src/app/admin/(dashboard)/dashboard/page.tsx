import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  CalendarClock,
  Eye,
  FileEdit,
  FolderTree,
  Loader2,
  Mail,
  Megaphone,
  Newspaper,
  Plus,
  Users,
  Video,
  CheckCircle2,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getDashboardStats } from "@/lib/admin-queries";
import { can, ROLE_LABEL } from "@/lib/permissions";
import { formatDateTime } from "@/lib/utils";
import { StatsCard } from "@/components/admin/stats-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { btnAccent, cardCls, pageTitle, tdCls, thCls } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Dashboard" };

export const instant = false;

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-7 animate-spin text-[#071B55]" aria-label="Loading dashboard" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();
  const session = await auth();
  const role = session?.user?.role;
  const s = await getDashboardStats();
  const roleLabel = role ? ROLE_LABEL[role] : "Staff";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className={pageTitle}>Dashboard</h1>
          <p className="text-sm text-slate-500">
            Welcome back, {session?.user?.name ?? "editor"} · {roleLabel}
          </p>
        </div>
        {can(role, "news") && (
          <Link href="/admin/news/create" className={btnAccent}>
            <Plus className="size-4" /> New article
          </Link>
        )}
      </div>

      <section aria-label="Content statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total articles" value={s.articles.total} icon={Newspaper} href="/admin/news" tone="navy" />
        <StatsCard
          label="Published"
          value={s.articles.published}
          icon={CheckCircle2}
          href="/admin/news?status=PUBLISHED"
          tone="green"
        />
        <StatsCard
          label="Drafts"
          value={s.articles.draft}
          icon={FileEdit}
          href="/admin/news?status=DRAFT"
          tone="amber"
        />
        <StatsCard
          label="Scheduled"
          value={s.articles.scheduled}
          icon={CalendarClock}
          href="/admin/news?status=SCHEDULED"
          tone="blue"
        />
        {can(role, "categories") && (
          <StatsCard label="Categories" value={s.categories} icon={FolderTree} href="/admin/categories" tone="navy" />
        )}
        {can(role, "videos") && (
          <StatsCard label="Videos" value={s.videos} icon={Video} href="/admin/videos" tone="navy" />
        )}
        {can(role, "inquiries") && (
          <StatsCard
            label="Pending contact inquiries"
            value={s.contactPending}
            icon={Mail}
            href="/admin/inquiries?status=PENDING"
            tone="red"
          />
        )}
        {can(role, "advertising") && (
          <StatsCard
            label="Pending ad inquiries"
            value={s.adPending}
            icon={Megaphone}
            href="/admin/advertising-inquiries?status=PENDING"
            tone="red"
          />
        )}
        {can(role, "settings") && (
          <StatsCard label="Newsletter subscribers" value={s.subscribers} icon={Users} tone="blue" />
        )}
        <StatsCard label="Total article views" value={s.views} icon={Eye} tone="navy" />
      </section>

      <section className={`${cardCls} overflow-hidden`}>
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-bold text-[#071B55]">Recent news</h2>
          <Link href="/admin/news" className="text-sm font-semibold text-[#0755D9] hover:underline">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-slate-50">
              <tr>
                <th className={thCls}>Title</th>
                <th className={thCls}>Category</th>
                <th className={thCls}>Status</th>
                <th className={thCls}>Author</th>
                <th className={thCls}>Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {s.recent.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                    No articles yet.
                  </td>
                </tr>
              )}
              {s.recent.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/60">
                  <td className={`${tdCls} max-w-sm`}>
                    <Link
                      href={`/admin/news/${a.id}/edit`}
                      className="line-clamp-1 font-semibold text-[#071B55] hover:underline"
                    >
                      {a.title}
                    </Link>
                  </td>
                  <td className={tdCls}>{a.category.name}</td>
                  <td className={tdCls}>
                    <StatusBadge status={a.status} />
                  </td>
                  <td className={tdCls}>{a.author.name}</td>
                  <td className={`${tdCls} whitespace-nowrap text-xs text-slate-500`}>
                    {formatDateTime(a.updatedat)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
