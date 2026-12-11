import type { Metadata } from "next";
import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/admin/access-denied";
import { CategoryManager } from "@/components/admin/category-form";
import { pageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Categories" };

export const instant = false;

export default async function CategoriesPage() {
  await connection();
  const session = await auth();
  if (!can(session?.user?.role, "categories")) {
    return <AccessDenied title="Categories" message="Only the owner and managers can manage categories." />;
  }

  const categories = await prisma.category.findMany({
    orderBy: [{ sortorder: "asc" }, { name: "asc" }],
    include: { _count: { select: { articles: true, videos: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className={pageTitle}>Categories</h1>
      <CategoryManager categories={categories} />
    </div>
  );
}
