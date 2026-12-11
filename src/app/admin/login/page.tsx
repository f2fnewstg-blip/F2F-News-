import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#06143D] via-[#071B55] to-[#0755D9] p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="h-1.5 bg-[#ED101B]" />
        <div className="p-8">
          <div className="mb-6 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/f2f-logo.png" alt="F2F News Channel" className="mx-auto h-36 w-36 object-contain" />
            <h1 className="mt-2 text-xl font-bold text-[#071B55]">Admin Sign In</h1>
            <p className="text-sm text-slate-500">Sign in to manage F2F News Channel</p>
          </div>
          <Suspense fallback={<div className="h-48" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
