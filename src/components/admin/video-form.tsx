"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/fetcher";
import { extractYoutubeId, formatDate, youtubeThumbnail } from "@/lib/utils";
import { StatusBadge } from "./status-badge";
import { DeleteButton } from "./delete-button";
import { btnAccent, btnGhost, btnPrimary, btnSecondary, cardCls, cardPad, hintCls, inputCls, labelCls, tdCls, thCls } from "./ui";

export type VideoRow = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  youtubeurl: string;
  youtubeid: string;
  thumbnail: string | null;
  categoryid: string | null;
  isfeatured: boolean;
  ispublished: boolean;
  publishedat: string;
  seotitle: string | null;
  metadescription: string | null;
  category: { name: string } | null;
};

type Category = { id: string; name: string };

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function VideoForm({ video, categories, onDone, onCancel }: { video?: VideoRow; categories: Category[]; onDone: () => void; onCancel: () => void }) {
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState({
    title: video?.title ?? "",
    slug: video?.slug ?? "",
    description: video?.description ?? "",
    youtubeurl: video?.youtubeurl ?? "",
    thumbnail: video?.thumbnail ?? "",
    categoryid: video?.categoryid ?? "",
    isfeatured: video?.isfeatured ?? false,
    ispublished: video?.ispublished ?? true,
    publishedat: video ? toLocalInput(video.publishedat) : "",
    seotitle: video?.seotitle ?? "",
    metadescription: video?.metadescription ?? "",
  });
  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) => setF((prev) => ({ ...prev, [key]: value }));

  const youtubeId = extractYoutubeId(f.youtubeurl);
  const previewThumb = f.thumbnail || (youtubeId ? youtubeThumbnail(youtubeId) : "");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!youtubeId) return void toast.error("Enter a valid YouTube URL");
    setSaving(true);
    try {
      await api(video ? `/api/admin/videos/${video.id}` : "/api/admin/videos", {
        method: video ? "PATCH" : "POST",
        json: {
          ...f,
          slug: f.slug.trim() || undefined,
          categoryid: f.categoryid || null,
          publishedat: f.publishedat ? new Date(f.publishedat).toISOString() : null,
        },
      });
      toast.success(video ? "Video updated" : "Video added");
      onDone();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save video");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className={`${cardPad} space-y-4`}>
      <h2 className="text-base font-bold text-[#071B55]">{video ? "Edit video" : "Add YouTube video"}</h2>

      <div>
        <label htmlFor="v-url" className={labelCls}>
          YouTube URL <span className="text-[#ED101B]">*</span>
        </label>
        <input id="v-url" type="url" value={f.youtubeurl} onChange={(e) => set("youtubeurl", e.target.value)} required placeholder="https://www.youtube.com/watch?v=…" className={inputCls} />
        {f.youtubeurl && !youtubeId && <p className="mt-1 text-xs text-[#ED101B]">Could not find a video ID in this URL.</p>}
      </div>

      {previewThumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={previewThumb} alt="Thumbnail preview" className="aspect-video w-full max-w-xs rounded-lg border border-slate-200 object-cover" />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="v-title" className={labelCls}>
            Title <span className="text-[#ED101B]">*</span>
          </label>
          <input id="v-title" value={f.title} onChange={(e) => set("title", e.target.value)} required minLength={3} maxLength={250} className={inputCls} />
        </div>
        <div>
          <label htmlFor="v-slug" className={labelCls}>
            Slug
          </label>
          <input id="v-slug" value={f.slug} onChange={(e) => set("slug", e.target.value)} placeholder="auto from title" className={inputCls} />
        </div>
        <div>
          <label htmlFor="v-cat" className={labelCls}>
            Category
          </label>
          <select id="v-cat" value={f.categoryid} onChange={(e) => set("categoryid", e.target.value)} className={inputCls}>
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="v-date" className={labelCls}>
            Publish date
          </label>
          <input id="v-date" type="datetime-local" value={f.publishedat} onChange={(e) => set("publishedat", e.target.value)} suppressHydrationWarning className={inputCls} />
          <p className={hintCls}>Defaults to now.</p>
        </div>
        <div>
          <label htmlFor="v-thumb" className={labelCls}>
            Custom thumbnail URL
          </label>
          <input id="v-thumb" value={f.thumbnail} onChange={(e) => set("thumbnail", e.target.value)} placeholder="Leave empty to use YouTube's" className={inputCls} />
        </div>
      </div>

      <div>
        <label htmlFor="v-desc" className={labelCls}>
          Description
        </label>
        <textarea id="v-desc" value={f.description} onChange={(e) => set("description", e.target.value)} rows={3} maxLength={2000} className={inputCls} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="v-seo" className={labelCls}>
            SEO title
          </label>
          <input id="v-seo" value={f.seotitle} onChange={(e) => set("seotitle", e.target.value)} maxLength={70} className={inputCls} />
        </div>
        <div>
          <label htmlFor="v-meta" className={labelCls}>
            Meta description
          </label>
          <input id="v-meta" value={f.metadescription} onChange={(e) => set("metadescription", e.target.value)} maxLength={180} className={inputCls} />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={f.ispublished} onChange={(e) => set("ispublished", e.target.checked)} className="size-4 accent-[#ED101B]" />
          Published
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={f.isfeatured} onChange={(e) => set("isfeatured", e.target.checked)} className="size-4 accent-[#ED101B]" />
          Featured
        </label>
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving && <Loader2 className="size-4 animate-spin" />}
          {video ? "Save changes" : "Add video"}
        </button>
        <button type="button" onClick={onCancel} className={btnSecondary}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function VideoManager({ videos, categories }: { videos: VideoRow[]; categories: Category[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<VideoRow | "new" | null>(null);

  const done = () => {
    setEditing(null);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {editing ? (
        <VideoForm key={editing === "new" ? "new" : editing.id} video={editing === "new" ? undefined : editing} categories={categories} onDone={done} onCancel={() => setEditing(null)} />
      ) : (
        <button type="button" onClick={() => setEditing("new")} className={btnAccent}>
          <Plus className="size-4" /> Add video
        </button>
      )}

      <div className={`${cardCls} overflow-x-auto`}>
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={thCls}>Video</th>
              <th className={thCls}>Category</th>
              <th className={thCls}>Status</th>
              <th className={thCls}>Published</th>
              <th className={`${thCls} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {videos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                  No videos found.
                </td>
              </tr>
            )}
            {videos.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50/60">
                <td className={`${tdCls} max-w-md`}>
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={v.thumbnail || youtubeThumbnail(v.youtubeid)} alt="" className="aspect-video w-24 shrink-0 rounded-md bg-slate-100 object-cover" />
                    <div className="min-w-0">
                      <p className="line-clamp-2 font-semibold text-[#071B55]">{v.title}</p>
                      {v.isfeatured && (
                        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-600">
                          <Star className="size-3" /> Featured
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className={tdCls}>{v.category?.name ?? "—"}</td>
                <td className={tdCls}>
                  <StatusBadge status={v.ispublished ? "PUBLISHED" : "DRAFT"} label={v.ispublished ? "Published" : "Hidden"} />
                </td>
                <td className={`${tdCls} whitespace-nowrap text-xs text-slate-500`}>{formatDate(v.publishedat)}</td>
                <td className={`${tdCls} text-right`}>
                  <div className="inline-flex items-center gap-1">
                    <button type="button" onClick={() => setEditing(v)} className={btnGhost + " px-2! py-1!"} aria-label={`Edit ${v.title}`}>
                      <Pencil className="size-4" />
                    </button>
                    <DeleteButton url={`/api/admin/videos/${v.id}`} label={v.title} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
