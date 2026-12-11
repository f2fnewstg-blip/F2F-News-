"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/fetcher";
import { btnSecondary, btnSm, hintCls, inputCls, labelCls } from "./ui";

type Props = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  hint?: string;
};

/** Single image picker: upload to /api/admin/upload or paste a URL. */
export function ImageUploadField({ label, value, onChange, folder = "general", hint }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);
      const media = await api<{ url: string }>("/api/admin/upload", { method: "POST", body });
      onChange(media.url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <span className={labelCls}>{label}</span>
      {value ? (
        <div className="relative mb-2 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="max-h-48 w-full object-contain" />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Remove image"
            className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-slate-700 shadow hover:text-[#ED101B]"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/… or https://…"
          className={inputCls}
          aria-label={`${label} URL`}
        />
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className={`${btnSecondary} ${btnSm} shrink-0`}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          Upload
        </button>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
      </div>
      <p className={hintCls}>{hint ?? "JPEG, PNG, WEBP or GIF · max 5MB"}</p>
    </div>
  );
}
