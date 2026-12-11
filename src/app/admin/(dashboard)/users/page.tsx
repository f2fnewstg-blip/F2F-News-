import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/admin/access-denied";
import { UserManager } from "@/components/admin/user-form";
import { pageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Users" };

export const instant = false;

export default function UsersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-7 animate-spin text-[#071B55]" aria-label="Loading users" />
        </div>
      }
    >
      <UsersContent />
    </Suspense>
  );
}

async function UsersContent() {
  await connection();
  const session = await auth();
  const role = session?.user?.role;

  if (!can(role, "users") || !role || !session?.user?.id) {
    return (
      <AccessDenied
        title="Users"
        message="Only the owner and managers can create or manage CMS staff accounts."
      />
    );
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isactive: true,
      createdat: true,
      _count: { select: { articles: true } },
    },
    orderBy: { createdat: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className={pageTitle}>Users</h1>
        <p className="mt-1 text-sm text-slate-600">
          Owner has full control. Managers can add managers and employees. Employees cannot manage users.
        </p>
      </div>
      <UserManager
        currentUserId={session.user.id}
        currentUserRole={role}
        users={users.map((u) => ({
          ...u,
          createdat: u.createdat.toISOString(),
        }))}
      />
    </div>
  );
}
