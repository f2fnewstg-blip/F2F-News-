import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { MediaUploader } from "@/components/admin/media-uploader";
import { Pagination } from "@/components/admin/pagination";
import { cardCls, pageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Media" };

export const instant = false;

const PAGE_SIZE = 24;

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);

  const [items, total] = await Promise.all([
    prisma.media.findMany({
      select: {
        id: true,
        filename: true,
        url: true,
        filetype: true,
        filesize: true,
        width: true,
        height: true,
      },
      orderBy: { createdat: "desc" },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    }),
    prisma.media.count(),
  ]);

  return (
    <div className="space-y-6">
      <h1 className={pageTitle}>Media library</h1>
      <MediaUploader items={items} />
      <div className={cardCls}>
        <Pagination
          page={page}
          total={total}
          totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
          basePath="/admin/media"
        />
      </div>
    </div>
  );
}
