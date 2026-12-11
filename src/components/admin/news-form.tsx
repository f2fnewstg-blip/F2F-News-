"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/fetcher";
import { createSlug } from "@/lib/utils";
import { RichTextEditor } from "./rich-text-editor";
import { ImageUploadField } from "./image-upload-field";
import { btnPrimary, btnSecondary, cardPad, hintCls, inputCls, labelCls } from "./ui";

type Status = "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";

export type NewsFormArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredimage: string | null;
  imagealt: string | null;
  imagecaption: string | null;
  categoryid: string;
  status: Status;
  isfeatured: boolean;
  isbreaking: boolean;
  istrending: boolean;
  scheduledat: string | null;
  seotitle: string | null;
  metadescription: string | null;
  canonicalurl: string | null;
  ogimage: string | null;
  tags: string[];
};

type Props = {
  categories: { id: string; name: string; nameen: string | null }[];
  tagSuggestions: string[];
  article?: NewsFormArticle;
  authorName: string;
  /** Owner/manager can publish live; employees are limited to draft/schedule. */
  canPublish?: boolean;
};

/** ISO -> value for <input type="datetime-local"> in the browser's timezone. */
function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const STATUS_LABEL: Record<Status, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  SCHEDULED: "Scheduled",
  ARCHIVED: "Archived",
};

const SUBMIT_LABEL: Record<Status, string> = {
  DRAFT: "Save draft",
  PUBLISHED: "Publish",
  SCHEDULED: "Schedule",
  ARCHIVED: "Archive",
};

function Counter({ value, max }: { value: string; max: number }) {
  return (
    <span className={value.length > max ? "text-[#ED101B]" : "text-slate-400"}>
      {value.length}/{max}
    </span>
  );
}

export function NewsForm({ categories, tagSuggestions, article, authorName, canPublish = true }: Props) {
  const router = useRouter();
  const isEdit = Boolean(article);
  const statusOptions: Status[] = canPublish
    ? (Object.keys(STATUS_LABEL) as Status[])
    : (["DRAFT", "SCHEDULED"] as Status[]);

  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [content, setContent] = useState(article?.content ?? "");
  const [featuredimage, setFeaturedimage] = useState(article?.featuredimage ?? "");
  const [imagealt, setImagealt] = useState(article?.imagealt ?? "");
  const [imagecaption, setImagecaption] = useState(article?.imagecaption ?? "");
  const [categoryid, setCategoryid] = useState(article?.categoryid ?? "");
  const [status, setStatus] = useState<Status>(() => {
    const initial = article?.status ?? "DRAFT";
    if (!canPublish && (initial === "PUBLISHED" || initial === "ARCHIVED")) return "DRAFT";
    return initial;
  });
  const [scheduled, setScheduled] = useState(toLocalInput(article?.scheduledat ?? null));
  const [isfeatured, setIsfeatured] = useState(article?.isfeatured ?? false);
  const [isbreaking, setIsbreaking] = useState(article?.isbreaking ?? false);
  const [istrending, setIstrending] = useState(article?.istrending ?? false);
  const [seotitle, setSeotitle] = useState(article?.seotitle ?? "");
  const [metadescription, setMetadescription] = useState(article?.metadescription ?? "");
  const [canonicalurl, setCanonicalurl] = useState(article?.canonicalurl ?? "");
  const [ogimage, setOgimage] = useState(article?.ogimage ?? "");
  const [tags, setTags] = useState<string[]>(article?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const categoryName = useMemo(() => categories.find((c) => c.id === categoryid)?.name ?? "", [categories, categoryid]);
  const originalSlug = article?.slug;
  const slugChanged = isEdit && slug.trim() !== "" && slug !== originalSlug;

  function onTitle(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(createSlug(value));
  }

  function addTags(raw: string) {
    const next = raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (!next.length) return;
    setTags((prev) => {
      const seen = new Set(prev.map((t) => t.toLowerCase()));
      const merged = [...prev];
      for (const t of next) {
        const key = t.toLowerCase();
        if (seen.has(key) || merged.length >= 15) continue;
        seen.add(key);
        merged.push(t);
      }
      return merged;
    });
    setTagInput("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;

    if (!categoryid) return void toast.error("Please choose a category");
    if (status === "SCHEDULED" && !scheduled) return void toast.error("Pick a date and time to schedule");

    const payload = {
      title,
      slug: slug.trim() || undefined,
      excerpt,
      content,
      featuredimage,
      imagealt,
      imagecaption,
      categoryid,
      status,
      isfeatured,
      isbreaking,
      istrending,
      scheduledat: status === "SCHEDULED" ? new Date(scheduled).toISOString() : null,
      seotitle,
      metadescription,
      canonicalurl,
      ogimage,
      tags: tagInput.trim() ? [...tags, tagInput.trim()] : tags,
    };

    setSaving(true);
    try {
      await api(isEdit ? `/api/admin/news/${article!.id}` : "/api/admin/news", {
        method: isEdit ? "PATCH" : "POST",
        json: payload,
      });
      toast.success(isEdit ? "Article updated" : "Article created");
      router.push("/admin/news");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save article");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* Main column */}
      <div className="space-y-6">
        <section className={cardPad}>
          <div className="space-y-4">
            <div>
              <label htmlFor="title" className={labelCls}>
                Headline <span className="text-[#ED101B]">*</span>
              </label>
              <input id="title" value={title} onChange={(e) => onTitle(e.target.value)} required minLength={5} maxLength={300} className={`${inputCls} text-base`} placeholder="Article headline" />
            </div>

            <div>
              <label htmlFor="slug" className={labelCls}>
                URL slug
              </label>
              <input
                id="slug"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setSlugTouched(true);
                }}
                className={inputCls}
                placeholder="auto-generated-from-headline"
              />
              {slugChanged ? (
                <p className="mt-1 text-xs text-amber-600">Old URL “{originalSlug}” will automatically redirect to the new slug.</p>
              ) : (
                <p className={hintCls}>Leave empty to generate from the headline.</p>
              )}
            </div>

            <div>
              <label htmlFor="excerpt" className={labelCls}>
                Summary / excerpt
              </label>
              <textarea id="excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} maxLength={500} rows={3} className={inputCls} />
              <p className={`${hintCls} text-right`}>
                <Counter value={excerpt} max={500} />
              </p>
            </div>
          </div>
        </section>

        <section className={cardPad}>
          <div className="mb-2 flex items-center justify-between">
            <span className={labelCls + " mb-0"}>
              Content <span className="text-[#ED101B]">*</span>
            </span>
            <button type="button" onClick={() => setPreview((p) => !p)} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0755D9] hover:underline">
              {preview ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              {preview ? "Back to editor" : "Preview"}
            </button>
          </div>

          {preview ? (
            <article className="rounded-lg border border-slate-200 p-5">
              {categoryName && <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#ED101B]">{categoryName}</p>}
              <h2 className="text-2xl font-extrabold leading-snug text-[#071B55]">{title || "Untitled article"}</h2>
              {excerpt && <p className="mt-2 text-slate-600">{excerpt}</p>}
              {featuredimage && (
                <figure className="my-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={featuredimage} alt={imagealt} className="w-full rounded-lg" />
                  {imagecaption && <figcaption className="mt-1 text-xs text-slate-500">{imagecaption}</figcaption>}
                </figure>
              )}
              <div className="rte-content mt-4" dangerouslySetInnerHTML={{ __html: content || "<p><em>Nothing to preview yet.</em></p>" }} />
            </article>
          ) : (
            <RichTextEditor value={content} onChange={setContent} placeholder="Write the article…" />
          )}
        </section>

        <section className={cardPad}>
          <h2 className="mb-4 text-base font-bold text-[#071B55]">Featured image</h2>
          <div className="space-y-4">
            <ImageUploadField label="Image" value={featuredimage} onChange={setFeaturedimage} folder="articles" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="imagealt" className={labelCls}>
                  Alt text
                </label>
                <input id="imagealt" value={imagealt} onChange={(e) => setImagealt(e.target.value)} maxLength={200} className={inputCls} />
              </div>
              <div>
                <label htmlFor="imagecaption" className={labelCls}>
                  Caption
                </label>
                <input id="imagecaption" value={imagecaption} onChange={(e) => setImagecaption(e.target.value)} maxLength={300} className={inputCls} />
              </div>
            </div>
          </div>
        </section>

        <section className={cardPad}>
          <h2 className="mb-4 text-base font-bold text-[#071B55]">SEO</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="seotitle" className={labelCls}>
                SEO title <Counter value={seotitle} max={70} />
              </label>
              <input id="seotitle" value={seotitle} onChange={(e) => setSeotitle(e.target.value)} maxLength={70} className={inputCls} placeholder={title} />
            </div>
            <div>
              <label htmlFor="metadescription" className={labelCls}>
                Meta description <Counter value={metadescription} max={180} />
              </label>
              <textarea id="metadescription" value={metadescription} onChange={(e) => setMetadescription(e.target.value)} maxLength={180} rows={3} className={inputCls} />
            </div>
            <div>
              <label htmlFor="canonicalurl" className={labelCls}>
                Canonical URL
              </label>
              <input id="canonicalurl" value={canonicalurl} onChange={(e) => setCanonicalurl(e.target.value)} className={inputCls} placeholder="https://…" />
            </div>
            <ImageUploadField label="Open Graph image" value={ogimage} onChange={setOgimage} folder="seo" hint="Shown when shared on social media. Falls back to the featured image." />
          </div>
        </section>
      </div>

      {/* Sidebar column */}
      <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <section className={cardPad}>
          <h2 className="mb-4 text-base font-bold text-[#071B55]">Publish</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="status" className={labelCls}>
                Status
              </label>
              <select id="status" value={status} onChange={(e) => setStatus(e.target.value as Status)} className={inputCls}>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
              {!canPublish && (
                <p className={hintCls}>Employees save drafts or schedule. A manager or owner publishes live.</p>
              )}
            </div>

            {status === "SCHEDULED" && (
              <div>
                <label htmlFor="scheduledat" className={labelCls}>
                  Publish on
                </label>
                <input id="scheduledat" type="datetime-local" value={scheduled} onChange={(e) => setScheduled(e.target.value)} required suppressHydrationWarning className={inputCls} />
                <p className={hintCls}>Goes live automatically at this time (your local time).</p>
              </div>
            )}

            <div>
              <label htmlFor="categoryid" className={labelCls}>
                Category <span className="text-[#ED101B]">*</span>
              </label>
              <select id="categoryid" value={categoryid} onChange={(e) => setCategoryid(e.target.value)} required className={inputCls}>
                <option value="">Select category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.nameen ? ` (${c.nameen})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {canPublish && (
              <fieldset className="space-y-2">
                <legend className={labelCls}>Placement</legend>
                {(
                  [
                    ["Featured", isfeatured, setIsfeatured],
                    ["Breaking news", isbreaking, setIsbreaking],
                    ["Trending", istrending, setIstrending],
                  ] as const
                ).map(([label, value, set]) => (
                  <label key={label} className="flex cursor-pointer items-center gap-2 text-sm text-[#202536]">
                    <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} className="size-4 rounded border-slate-300 accent-[#ED101B]" />
                    {label}
                  </label>
                ))}
              </fieldset>
            )}

            <p className="text-xs text-slate-500">
              Author: <span className="font-medium text-[#202536]">{authorName}</span>
            </p>

            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={saving} className={`${btnPrimary} flex-1`}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                {isEdit && status !== "ARCHIVED" ? (status === "PUBLISHED" ? "Update" : SUBMIT_LABEL[status]) : SUBMIT_LABEL[status]}
              </button>
              <Link href="/admin/news" className={btnSecondary}>
                Cancel
              </Link>
            </div>
          </div>
        </section>

        <section className={cardPad}>
          <h2 className="mb-3 text-base font-bold text-[#071B55]">Tags</h2>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 rounded-full bg-[#071B55]/10 px-2.5 py-1 text-xs font-medium text-[#071B55]">
                {t}
                <button type="button" aria-label={`Remove tag ${t}`} onClick={() => setTags(tags.filter((x) => x !== t))} className="hover:text-[#ED101B]">
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
          <input
            list="tag-suggestions"
            value={tagInput}
            onChange={(e) => {
              const v = e.target.value;
              if (v.endsWith(",")) addTags(v);
              else setTagInput(v);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTags(tagInput);
              }
            }}
            onBlur={() => addTags(tagInput)}
            className={inputCls}
            placeholder="Type a tag, press Enter"
          />
          <datalist id="tag-suggestions">
            {tagSuggestions.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
          <p className={hintCls}>Up to 15 tags.</p>
        </section>
      </aside>
    </form>
  );
}
