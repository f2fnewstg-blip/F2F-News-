import type { Metadata } from "next";
import { connection } from "next/server";
import { InquiryStatus, type Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/admin/access-denied";
import { InquiryTable } from "@/components/admin/inquiry-table";
import { Pagination } from "@/components/admin/pagination";
import { pageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Advertising inquiries" };

export const instant = false;

export default async function AdvertisingInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await connection();
  const session = await auth();
  if (!can(session?.user?.role, "advertising")) {
    return (
      <AccessDenied
        title="Advertising inquiries"
        message="Only the owner and managers can view advertising inquiries."
      />
    );
  }

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const q = sp.q?.trim() || undefined;
  const status = sp.status && sp.status in InquiryStatus ? (sp.status as InquiryStatus) : undefined;

  const where: Prisma.AdvertisinginquiryWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { companyname: { contains: q, mode: "insensitive" } },
            { contactperson: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [rows, total, grouped] = await Promise.all([
    prisma.advertisinginquiry.findMany({
      where,
      orderBy: { createdat: "desc" },
      take: ADMIN_PAGE_SIZE,
      skip: (page - 1) * ADMIN_PAGE_SIZE,
    }),
    prisma.advertisinginquiry.count({ where }),
    prisma.advertisinginquiry.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className={pageTitle}>Advertising inquiries</h1>
      <InquiryTable
        kind="advertising"
        basePath="/admin/advertising-inquiries"
        status={status}
        q={q}
        counts={Object.fromEntries(grouped.map((g) => [g.status, g._count._all]))}
        rows={rows.map((r) => ({
          id: r.id,
          createdat: r.createdat.toISOString(),
          status: r.status,
          name: r.contactperson,
          title: r.companyname,
          email: r.email,
          phone: r.phone,
          message: r.message,
          details: [
            { label: "Company", value: r.companyname },
            { label: "Advertising type", value: r.advertisingtype },
            ...(r.budgetrange ? [{ label: "Budget", value: r.budgetrange }] : []),
          ],
        }))}
      >
        <Pagination
          page={page}
          total={total}
          totalPages={Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE))}
          basePath="/admin/advertising-inquiries"
          query={{ status, q }}
        />
      </InquiryTable>
    </div>
  );
}
