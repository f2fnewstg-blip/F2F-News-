import type { Metadata } from "next";
import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/admin/access-denied";
import { VideoManager } from "@/components/admin/video-form";
import { Pagination } from "@/components/admin/pagination";
import { cardCls, pageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Videos" };

export const instant = false;

export default async function VideosPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await connection();
  const session = await auth();
  if (!can(session?.user?.role, "videos")) {
    return <AccessDenied title="Videos" message="Only the owner and managers can manage videos." />;
  }

  const page = Math.max(1, Number((await searchParams).page) || 1);

  const [videos, total, categories] = await Promise.all([
    prisma.video.findMany({
      include: { category: { select: { name: true } } },
      orderBy: { publishedat: "desc" },
      take: ADMIN_PAGE_SIZE,
      skip: (page - 1) * ADMIN_PAGE_SIZE,
    }),
    prisma.video.count(),
    prisma.category.findMany({ select: { id: true, name: true }, orderBy: { sortorder: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className={pageTitle}>Videos</h1>
      <VideoManager
        videos={videos.map((v) => ({ ...v, publishedat: v.publishedat.toISOString() }))}
        categories={categories}
      />
      <div className={cardCls}>
        <Pagination
          page={page}
          total={total}
          totalPages={Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE))}
          basePath="/admin/videos"
        />
      </div>
    </div>
  );
}
