import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Flame, Plus, Search, Star, TrendingUp } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { listNews } from "@/lib/admin-queries";
import { can } from "@/lib/permissions";
import { formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/admin/status-badge";
import { DeleteButton } from "@/components/admin/delete-button";
import { Pagination } from "@/components/admin/pagination";
import { btnAccent, btnPrimary, btnSecondary, cardCls, inputCls, pageTitle, tdCls, thCls } from "@/components/admin/ui";

export const metadata: Metadata = { title: "News" };

export const instant = false;

type SP = Promise<{ q?: string; status?: string; category?: string; flag?: string; page?: string }>;

export default async function NewsListPage({ searchParams }: { searchParams: SP }) {
  await connection();
  const session = await auth();
  const role = session?.user?.role;
  const canManageAll = can(role, "news.manage_all");
  const userId = session?.user?.id;

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const [{ items, total, totalPages }, categories] = await Promise.all([
    listNews({ page, q: sp.q?.trim(), status: sp.status, categoryid: sp.category, flag: sp.flag }),
    prisma.category.findMany({ select: { id: true, name: true }, orderBy: { sortorder: "asc" } }),
  ]);

  const hasFilters = Boolean(sp.q || sp.status || sp.category || sp.flag);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={pageTitle}>News</h1>
        <Link href="/admin/news/create" className={btnAccent}>
          <Plus className="size-4" /> New article
        </Link>
      </div>

      <form
        method="get"
        className={`${cardCls} grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_160px_180px_160px_auto]`}
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={sp.q} placeholder="Search title or slug…" className={`${inputCls} pl-9`} />
        </div>
        <select name="status" defaultValue={sp.status ?? ""} className={inputCls} aria-label="Status">
          <option value="">All statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <select name="category" defaultValue={sp.category ?? ""} className={inputCls} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select name="flag" defaultValue={sp.flag ?? ""} className={inputCls} aria-label="Placement">
          <option value="">Any placement</option>
          <option value="featured">Featured</option>
          <option value="breaking">Breaking</option>
          <option value="trending">Trending</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className={btnPrimary}>
            Filter
          </button>
          {hasFilters && (
            <Link href="/admin/news" className={btnSecondary}>
              Reset
            </Link>
          )}
        </div>
      </form>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={thCls}>Article</th>
                <th className={thCls}>Category</th>
                <th className={thCls}>Status</th>
                <th className={thCls}>Author</th>
                <th className={thCls}>Date</th>
                <th className={thCls}>Views</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                    {hasFilters ? "No articles match these filters." : "No articles yet. Create your first one."}
                  </td>
                </tr>
              )}
              {items.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/60">
                  <td className={`${tdCls} max-w-md`}>
                    <div className="flex items-center gap-3">
                      {a.featuredimage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={a.featuredimage} alt="" className="size-12 shrink-0 rounded-md bg-slate-100 object-cover" />
                      ) : (
                        <div className="size-12 shrink-0 rounded-md bg-slate-100" />
                      )}
                      <div className="min-w-0">
                        <Link
                          href={`/admin/news/${a.id}/edit`}
                          className="line-clamp-2 font-semibold text-[#071B55] hover:underline"
                        >
                          {a.title}
                        </Link>
                        <div className="mt-1 flex gap-2 text-xs">
                          {a.isbreaking && (
                            <span className="inline-flex items-center gap-0.5 font-semibold text-[#ED101B]">
                              <Flame className="size-3" /> Breaking
                            </span>
                          )}
                          {a.isfeatured && (
                            <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                              <Star className="size-3" /> Featured
                            </span>
                          )}
                          {a.istrending && (
                            <span className="inline-flex items-center gap-0.5 font-semibold text-[#0755D9]">
                              <TrendingUp className="size-3" /> Trending
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className={tdCls}>{a.category.name}</td>
                  <td className={tdCls}>
                    <StatusBadge status={a.status} />
                  </td>
                  <td className={tdCls}>{a.author.name}</td>
                  <td className={`${tdCls} whitespace-nowrap text-xs text-slate-500`}>
                    {a.status === "SCHEDULED" && a.scheduledat
                      ? `Goes live ${formatDateTime(a.scheduledat)}`
                      : a.publishedat
                        ? formatDateTime(a.publishedat)
                        : `Edited ${formatDateTime(a.updatedat)}`}
                  </td>
                  <td className={tdCls}>{a.viewcount.toLocaleString("en-IN")}</td>
                  <td className={`${tdCls} text-right`}>
                    {(canManageAll || a.authorid === userId) && (
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/admin/news/${a.id}/edit`}
                          className="rounded-md px-2 py-1 text-xs font-semibold text-[#0755D9] hover:bg-blue-50"
                        >
                          Edit
                        </Link>
                        {(canManageAll || a.status !== "PUBLISHED") && (
                          <DeleteButton url={`/api/admin/news/${a.id}`} label={a.title} />
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          basePath="/admin/news"
          query={{ q: sp.q, status: sp.status, category: sp.category, flag: sp.flag }}
        />
      </div>
    </div>
  );
}
