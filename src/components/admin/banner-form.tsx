"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { AD_POSITIONS } from "@/lib/constants";
import { api } from "@/lib/fetcher";
import { DeleteButton } from "./delete-button";
import { ImageUploadField } from "./image-upload-field";
import { StatusBadge } from "./status-badge";
import { btnAccent, btnGhost, btnPrimary, btnSecondary, cardCls, cardPad, inputCls, labelCls, tdCls, thCls } from "./ui";

export type BannerRow = {
  id: string;
  name: string;
  imageurl: string;
  linkurl: string | null;
  position: string;
  isactive: boolean;
  sortorder: number;
  startdate: string | null;
  enddate: string | null;
};

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function positionLabel(value: string) {
  return AD_POSITIONS.find((p) => p.value === value)?.label ?? value;
}

function BannerEditor({
  banner,
  onDone,
  onCancel,
}: {
  banner?: BannerRow;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState({
    name: banner?.name ?? "",
    imageurl: banner?.imageurl ?? "",
    linkurl: banner?.linkurl ?? "",
    position: banner?.position ?? "sidebar",
    isactive: banner?.isactive ?? true,
    sortorder: banner?.sortorder ?? 0,
    startdate: toLocalInput(banner?.startdate ?? null),
    enddate: toLocalInput(banner?.enddate ?? null),
  });
  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) =>
    setF((prev) => ({ ...prev, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.imageurl.trim()) return void toast.error("Upload a banner image");
    setSaving(true);
    try {
      await api(banner ? `/api/admin/banners/${banner.id}` : "/api/admin/banners", {
        method: banner ? "PATCH" : "POST",
        json: {
          ...f,
          linkurl: f.linkurl.trim(),
          startdate: f.startdate ? new Date(f.startdate).toISOString() : null,
          enddate: f.enddate ? new Date(f.enddate).toISOString() : null,
        },
      });
      toast.success(banner ? "Banner updated" : "Banner created");
      onDone();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save banner");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className={`${cardPad} space-y-4`}>
      <h2 className="text-base font-bold text-[#071B55]">{banner ? "Edit banner" : "Add banner"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="b-name" className={labelCls}>
            Name <span className="text-[#ED101B]">*</span>
          </label>
          <input
            id="b-name"
            value={f.name}
            onChange={(e) => set("name", e.target.value)}
            required
            className={inputCls}
            placeholder="Homepage mid sponsor"
          />
        </div>
        <ImageUploadField
          label="Banner image"
          value={f.imageurl}
          onChange={(u) => set("imageurl", u)}
          folder="banners"
        />
        <div>
          <label htmlFor="b-link" className={labelCls}>
            Click URL
          </label>
          <input
            id="b-link"
            type="url"
            value={f.linkurl}
            onChange={(e) => set("linkurl", e.target.value)}
            className={inputCls}
            placeholder="https://…"
          />
        </div>
        <div>
          <label htmlFor="b-pos" className={labelCls}>
            Position
          </label>
          <select
            id="b-pos"
            value={f.position}
            onChange={(e) => set("position", e.target.value)}
            className={inputCls}
          >
            {AD_POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="b-sort" className={labelCls}>
            Sort order
          </label>
          <input
            id="b-sort"
            type="number"
            min={0}
            value={f.sortorder}
            onChange={(e) => set("sortorder", Number(e.target.value) || 0)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="b-start" className={labelCls}>
            Start (optional)
          </label>
          <input
            id="b-start"
            type="datetime-local"
            value={f.startdate}
            onChange={(e) => set("startdate", e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="b-end" className={labelCls}>
            End (optional)
          </label>
          <input
            id="b-end"
            type="datetime-local"
            value={f.enddate}
            onChange={(e) => set("enddate", e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={f.isactive}
          onChange={(e) => set("isactive", e.target.checked)}
          className="size-4 accent-[#ED101B]"
        />
        Active
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : null}
          {banner ? "Save changes" : "Create banner"}
        </button>
        <button type="button" onClick={onCancel} className={btnSecondary}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function BannerManager({ banners }: { banners: BannerRow[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editing, setEditing] = useState<BannerRow | undefined>();

  function refresh() {
    setMode("list");
    setEditing(undefined);
    router.refresh();
  }

  if (mode === "create" || mode === "edit") {
    return (
      <BannerEditor
        banner={mode === "edit" ? editing : undefined}
        onDone={refresh}
        onCancel={() => {
          setMode("list");
          setEditing(undefined);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            setEditing(undefined);
            setMode("create");
          }}
          className={btnAccent}
        >
          <Plus className="size-4" /> Add banner
        </button>
      </div>

      <div className={`${cardCls} overflow-x-auto`}>
        <table className="min-w-full">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={thCls}>Preview</th>
              <th className={thCls}>Name</th>
              <th className={thCls}>Position</th>
              <th className={thCls}>Status</th>
              <th className={thCls}>Order</th>
              <th className={thCls}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {banners.map((b) => (
              <tr key={b.id} className="border-b border-slate-100 last:border-0">
                <td className={tdCls}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.imageurl} alt="" className="h-12 w-28 rounded-md object-cover" />
                </td>
                <td className={`${tdCls} font-semibold`}>{b.name}</td>
                <td className={tdCls}>{positionLabel(b.position)}</td>
                <td className={tdCls}>
                  <StatusBadge
                    status={b.isactive ? "ACTIVE" : "INACTIVE"}
                    label={b.isactive ? "Active" : "Inactive"}
                  />
                </td>
                <td className={tdCls}>{b.sortorder}</td>
                <td className={tdCls}>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${b.name}`}
                      onClick={() => {
                        setEditing(b);
                        setMode("edit");
                      }}
                      className={`${btnGhost} px-2! py-1.5!`}
                    >
                      <Pencil className="size-4" />
                    </button>
                    <DeleteButton url={`/api/admin/banners/${b.id}`} label={b.name} onDeleted={refresh} />
                  </div>
                </td>
              </tr>
            ))}
            {banners.length === 0 && (
              <tr>
                <td colSpan={6} className={`${tdCls} text-center text-slate-500`}>
                  No banners yet. Add placements for home, sidebar, articles or footer.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
