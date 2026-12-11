"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/fetcher";
import { StatusBadge } from "./status-badge";
import { ImageUploadField } from "./image-upload-field";
import { btnAccent, btnGhost, btnPrimary, btnSecondary, cardCls, cardPad, hintCls, inputCls, labelCls, tdCls, thCls } from "./ui";

export type CategoryRow = {
  id: string;
  name: string;
  nameen: string | null;
  slug: string;
  description: string | null;
  image: string | null;
  seotitle: string | null;
  metadescription: string | null;
  sortorder: number;
  isactive: boolean;
  _count: { articles: number; videos: number };
};

export function CategoryForm({ category, onDone, onCancel }: { category?: CategoryRow; onDone: () => void; onCancel: () => void }) {
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState({
    name: category?.name ?? "",
    nameen: category?.nameen ?? "",
    slug: category?.slug ?? "",
    description: category?.description ?? "",
    image: category?.image ?? "",
    seotitle: category?.seotitle ?? "",
    metadescription: category?.metadescription ?? "",
    sortorder: String(category?.sortorder ?? 0),
    isactive: category?.isactive ?? true,
  });
  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) => setF((prev) => ({ ...prev, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api(category ? `/api/admin/categories/${category.id}` : "/api/admin/categories", {
        method: category ? "PATCH" : "POST",
        json: { ...f, slug: f.slug.trim() || undefined, sortorder: Number(f.sortorder) || 0 },
      });
      toast.success(category ? "Category updated" : "Category created");
      onDone();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save category");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className={`${cardPad} space-y-4`}>
      <h2 className="text-base font-bold text-[#071B55]">{category ? `Edit “${category.name}”` : "New category"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cat-name" className={labelCls}>
            Name (Telugu) <span className="text-[#ED101B]">*</span>
          </label>
          <input id="cat-name" value={f.name} onChange={(e) => set("name", e.target.value)} required minLength={2} className={inputCls} />
        </div>
        <div>
          <label htmlFor="cat-nameen" className={labelCls}>
            Name (English)
          </label>
          <input id="cat-nameen" value={f.nameen} onChange={(e) => set("nameen", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="cat-slug" className={labelCls}>
            Slug
          </label>
          <input id="cat-slug" value={f.slug} onChange={(e) => set("slug", e.target.value)} className={inputCls} placeholder="auto from English name" />
          <p className={hintCls}>Changing a slug changes the category URL.</p>
        </div>
        <div>
          <label htmlFor="cat-order" className={labelCls}>
            Sort order
          </label>
          <input id="cat-order" type="number" min={0} value={f.sortorder} onChange={(e) => set("sortorder", e.target.value)} className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="cat-desc" className={labelCls}>
          Description
        </label>
        <textarea id="cat-desc" value={f.description} onChange={(e) => set("description", e.target.value)} rows={2} maxLength={1000} className={inputCls} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cat-seotitle" className={labelCls}>
            SEO title
          </label>
          <input id="cat-seotitle" value={f.seotitle} onChange={(e) => set("seotitle", e.target.value)} maxLength={70} className={inputCls} />
        </div>
        <div>
          <label htmlFor="cat-meta" className={labelCls}>
            Meta description
          </label>
          <input id="cat-meta" value={f.metadescription} onChange={(e) => set("metadescription", e.target.value)} maxLength={180} className={inputCls} />
        </div>
      </div>
      <ImageUploadField label="Category image" value={f.image} onChange={(v) => set("image", v)} folder="categories" />
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" checked={f.isactive} onChange={(e) => set("isactive", e.target.checked)} className="size-4 accent-[#ED101B]" />
        Active (visible on the website)
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving && <Loader2 className="size-4 animate-spin" />}
          {category ? "Save changes" : "Create category"}
        </button>
        <button type="button" onClick={onCancel} className={btnSecondary}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function DeleteDialog({ category, others, onClose, onDone }: { category: CategoryRow; others: CategoryRow[]; onClose: () => void; onDone: () => void }) {
  const needsReassign = category._count.articles > 0;
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      const qs = target ? `?reassignto=${encodeURIComponent(target)}` : "";
      await api(`/api/admin/categories/${category.id}${qs}`, { method: "DELETE" });
      toast.success("Category deleted");
      onDone();
    } catch (error) {
      toast.error(error instanceof ApiError || error instanceof Error ? error.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Delete category">
      <div className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold text-[#071B55]">Delete “{category.name}”?</h2>
        {needsReassign ? (
          <>
            <p className="text-sm text-slate-600">
              This category has <strong>{category._count.articles}</strong> article(s). Move them to another category before deleting.
            </p>
            <div>
              <label htmlFor="reassign" className={labelCls}>
                Move articles to
              </label>
              <select id="reassign" value={target} onChange={(e) => setTarget(e.target.value)} className={inputCls}>
                <option value="">Select category…</option>
                {others.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.nameen ? ` (${c.nameen})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-600">This cannot be undone.{category._count.videos > 0 && ` ${category._count.videos} video(s) will become uncategorised.`}</p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button type="button" onClick={confirm} disabled={busy || (needsReassign && !target)} className={btnAccent}>
            {busy && <Loader2 className="size-4 animate-spin" />}
            {needsReassign ? "Move & delete" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<CategoryRow | "new" | null>(null);
  const [deleting, setDeleting] = useState<CategoryRow | null>(null);

  const refresh = () => {
    setEditing(null);
    setDeleting(null);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {editing ? (
        <CategoryForm key={editing === "new" ? "new" : editing.id} category={editing === "new" ? undefined : editing} onDone={refresh} onCancel={() => setEditing(null)} />
      ) : (
        <div>
          <button type="button" onClick={() => setEditing("new")} className={btnAccent}>
            <Plus className="size-4" /> New category
          </button>
        </div>
      )}

      <div className={`${cardCls} overflow-x-auto`}>
        <table className="w-full min-w-[680px]">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={thCls}>Order</th>
              <th className={thCls}>Name</th>
              <th className={thCls}>Slug</th>
              <th className={thCls}>Articles</th>
              <th className={thCls}>Status</th>
              <th className={`${thCls} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                  No categories yet.
                </td>
              </tr>
            )}
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/60">
                <td className={tdCls}>{c.sortorder}</td>
                <td className={tdCls}>
                  <p className="font-semibold text-[#071B55]">{c.name}</p>
                  {c.nameen && <p className="text-xs text-slate-500">{c.nameen}</p>}
                </td>
                <td className={`${tdCls} font-mono text-xs`}>{c.slug}</td>
                <td className={tdCls}>{c._count.articles}</td>
                <td className={tdCls}>
                  <StatusBadge status={c.isactive ? "ACTIVE" : "INACTIVE"} label={c.isactive ? "Active" : "Hidden"} />
                </td>
                <td className={`${tdCls} text-right`}>
                  <div className="inline-flex gap-1">
                    <button type="button" onClick={() => setEditing(c)} className={btnGhost + " px-2! py-1!"} aria-label={`Edit ${c.name}`}>
                      <Pencil className="size-4" />
                    </button>
                    <button type="button" onClick={() => setDeleting(c)} className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-[#ED101B]" aria-label={`Delete ${c.name}`}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {deleting && <DeleteDialog category={deleting} others={categories.filter((c) => c.id !== deleting.id)} onClose={() => setDeleting(null)} onDone={refresh} />}
    </div>
  );
}
