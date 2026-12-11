import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getNewsFormOptions } from "@/lib/admin-queries";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/admin/access-denied";
import { NewsForm } from "@/components/admin/news-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { pageTitle } from "@/components/admin/ui";
import { publishDueScheduledArticles } from "@/lib/publish";

export const metadata: Metadata = { title: "Edit article" };

export const instant = false;

export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  await publishDueScheduledArticles();

  const [session, article, options] = await Promise.all([
    auth(),
    prisma.newsarticle.findUnique({
      where: { id },
      include: {
        tags: { select: { tag: { select: { name: true } } } },
        author: { select: { id: true, name: true } },
      },
    }),
    getNewsFormOptions(),
  ]);
  if (!article) notFound();

  const role = session?.user?.role;
  if (!can(role, "news.manage_all") && article.authorid !== session?.user?.id) {
    return (
      <AccessDenied
        title="Edit article"
        message="Employees can only edit their own articles. Ask a manager or owner for help with someone else's story."
      />
    );
  }

  const { tags, author, scheduledat, ...rest } = article;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/news" className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-[#071B55]">
          <ArrowLeft className="size-4" /> Back to news
        </Link>
        <div className="flex items-center gap-3">
          <h1 className={pageTitle}>Edit article</h1>
          <StatusBadge status={article.status} />
        </div>
      </div>
      <NewsForm
        {...options}
        authorName={author.name}
        canPublish={can(role, "news.publish")}
        article={{
          ...rest,
          scheduledat: scheduledat?.toISOString() ?? null,
          tags: tags.map((t) => t.tag.name),
        }}
      />
    </div>
  );
}
