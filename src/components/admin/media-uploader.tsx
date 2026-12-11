"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/fetcher";
import { cn } from "@/lib/utils";
import { DeleteButton } from "./delete-button";
import { btnPrimary, btnSm, cardCls } from "./ui";

export type MediaItem = {
  id: string;
  filename: string;
  url: string;
  filetype: string;
  filesize: number | null;
  width: number | null;
  height: number | null;
};

const MAX = 5 * 1024 * 1024;
const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function formatSize(bytes: number | null) {
  if (!bytes) return "";
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export function MediaUploader({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  async function uploadAll(files: FileList | File[]) {
    const list = Array.from(files);
    let done = 0;
    setUploading(list.length);
    for (const file of list) {
      if (!ACCEPT.includes(file.type)) {
        toast.error(`${file.name}: only JPEG, PNG, WEBP or GIF allowed`);
      } else if (file.size > MAX) {
        toast.error(`${file.name}: larger than 5MB`);
      } else {
        try {
          const body = new FormData();
          body.append("file", file);
          await api("/api/admin/media", { method: "POST", body });
          done++;
        } catch (error) {
          toast.error(`${file.name}: ${error instanceof Error ? error.message : "upload failed"}`);
        }
      }
      setUploading((n) => n - 1);
    }
    if (input.current) input.current.value = "";
    if (done) {
      toast.success(`${done} file${done > 1 ? "s" : ""} uploaded`);
      router.refresh();
    }
  }

  async function copy(url: string, id: string) {
    const full = url.startsWith("/") ? `${window.location.origin}${url}` : url;
    await navigator.clipboard.writeText(full);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) uploadAll(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-white p-10 text-center transition-colors",
          dragging ? "border-[#ED101B] bg-red-50/40" : "border-slate-300",
        )}
      >
        {uploading ? <Loader2 className="size-10 animate-spin text-[#071B55]" /> : <UploadCloud className="size-10 text-[#071B55]" />}
        <p className="text-sm text-slate-600">{uploading ? `Uploading… ${uploading} remaining` : "Drag & drop images here, or"}</p>
        <button type="button" disabled={uploading > 0} onClick={() => input.current?.click()} className={btnPrimary}>
          Choose files
        </button>
        <p className="text-xs text-slate-400">JPEG, PNG, WEBP, GIF · max 5MB each</p>
        <input ref={input} type="file" multiple accept={ACCEPT.join(",")} className="hidden" onChange={(e) => e.target.files && uploadAll(e.target.files)} />
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No media uploaded yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((m) => (
            <li key={m.id} className={`${cardCls} overflow-hidden`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.filename} loading="lazy" className="aspect-square w-full bg-slate-100 object-cover" />
              <div className="space-y-2 p-2.5">
                <p className="truncate text-xs font-medium text-[#202536]" title={m.filename}>
                  {m.filename}
                </p>
                <p className="text-[11px] text-slate-400">
                  {[m.width && m.height ? `${m.width}×${m.height}` : null, formatSize(m.filesize)].filter(Boolean).join(" · ")}
                </p>
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => copy(m.url, m.id)} className={`inline-flex items-center gap-1 rounded-md border border-slate-300 text-[#202536] hover:bg-slate-50 ${btnSm}`}>
                    {copied === m.id ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                    {copied === m.id ? "Copied" : "Copy URL"}
                  </button>
                  <DeleteButton url={`/api/admin/media/${m.id}`} label={m.filename} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
