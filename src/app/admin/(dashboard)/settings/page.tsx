import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/admin/access-denied";
import { SettingsForm, type SettingsValues } from "@/components/admin/settings-form";
import { pageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Settings" };

export const instant = false;

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-7 animate-spin text-[#071B55]" aria-label="Loading settings" />
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  await connection();
  const session = await auth();

  if (!can(session?.user?.role, "settings")) {
    return (
      <AccessDenied
        title="Settings"
        message="Only the site owner can change website settings."
      />
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, updatedat: _updatedat, ...settings } = await prisma.websitesettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  return (
    <div className="space-y-6">
      <h1 className={pageTitle}>Settings</h1>
      <SettingsForm initial={settings satisfies SettingsValues} />
    </div>
  );
}
