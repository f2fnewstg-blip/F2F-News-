import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { CONTENT_ROLES } from "@/lib/api";
import { Sidebar } from "@/components/admin/sidebar";
import { LogoutButton } from "@/components/admin/logout-button";

function Fallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB]">
      <Loader2 className="size-8 animate-spin text-[#071B55]" aria-label="Loading" />
    </div>
  );
}

/** Second line of defence behind proxy.ts: verifies the session and role on the server. */
async function AuthGate({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  if (!CONTENT_ROLES.includes(session.user.role)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F5F7FB] p-6 text-center">
        <h1 className="text-xl font-bold text-[#071B55]">No access to the admin panel</h1>
        <p className="max-w-md text-sm text-slate-600">
          Your account role ({session.user.role}) cannot manage content. Ask an administrator to change your role.
        </p>
        <LogoutButton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <Sidebar user={{ name: session.user.name, email: session.user.email, role: session.user.role }} />
      <main className="md:pl-64">
        <div className="mx-auto max-w-7xl p-4 md:p-8">{children}</div>
      </main>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Fallback />}>
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
