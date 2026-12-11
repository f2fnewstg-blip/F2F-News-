"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/fetcher";

type Props = {
  url: string;
  /** Used in the confirmation prompt, e.g. the article title. */
  label: string;
  onDeleted?: () => void;
};

export function DeleteButton({ url, label, onDeleted }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await api(url, { method: "DELETE" });
      toast.success("Deleted");
      onDeleted?.();
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={remove}
      disabled={busy}
      aria-label={`Delete ${label}`}
      title="Delete"
      className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-[#ED101B] disabled:opacity-50"
    >
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
    </button>
  );
}
