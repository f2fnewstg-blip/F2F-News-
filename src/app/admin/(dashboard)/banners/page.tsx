import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/admin/access-denied";
import { BannerManager } from "@/components/admin/banner-form";
import { pageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Ad Banners" };

export const instant = false;

export default async function BannersPage() {
  await connection();
  const session = await auth();
  if (!can(session?.user?.role, "banners")) {
    return <AccessDenied title="Ad Banners" message="Only the owner and managers can manage ad banners." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className={pageTitle}>Ad Banners</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage display placements on home, sidebar, article pages and footer.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="size-7 animate-spin text-[#071B55]" aria-label="Loading banners" />
          </div>
        }
      >
        <BannersList />
      </Suspense>
    </div>
  );
}

async function BannersList() {
  const banners = await prisma.adbanner.findMany({
    orderBy: [{ position: "asc" }, { sortorder: "asc" }, { createdat: "desc" }],
  });

  return (
    <BannerManager
      banners={banners.map((b) => ({
        ...b,
        startdate: b.startdate?.toISOString() ?? null,
        enddate: b.enddate?.toISOString() ?? null,
      }))}
    />
  );
}
