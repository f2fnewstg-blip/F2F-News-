import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowLeft, Loader2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { getNewsFormOptions } from "@/lib/admin-queries";
import { can } from "@/lib/permissions";
import { NewsForm } from "@/components/admin/news-form";
import { pageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New article" };

export const instant = false;

export default function CreateNewsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-7 animate-spin text-[#071B55]" aria-label="Loading form" />
        </div>
      }
    >
      <CreateNewsContent />
    </Suspense>
  );
}

async function CreateNewsContent() {
  await connection();
  const [session, options] = await Promise.all([auth(), getNewsFormOptions()]);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/news"
          className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-[#071B55]"
        >
          <ArrowLeft className="size-4" /> Back to news
        </Link>
        <h1 className={pageTitle}>New article</h1>
      </div>
      <NewsForm
        {...options}
        authorName={session?.user?.name ?? "You"}
        canPublish={can(session?.user?.role, "news.publish")}
      />
    </div>
  );
}
