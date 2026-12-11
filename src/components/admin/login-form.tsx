"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2, Lock, Mail } from "lucide-react";
import { btnPrimary, inputCls, labelCls } from "./ui";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Only allow redirects back into /admin to avoid open redirects.
  const callback = params.get("callbackUrl");
  const target = callback && callback.startsWith("/admin") && !callback.startsWith("//") ? callback : "/admin/dashboard";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    setError(null);
    try {
      const res = await signIn("credentials", {
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        redirect: false,
      });
      if (!res || res.error) {
        setError(
          res?.error === "Configuration"
            ? "Server cannot reach the database. Start it with npm run db:local, then try again."
            : "Invalid email or password.",
        );
        return;
      }
      router.replace(target);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="email" className={labelCls}>
          Email
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input id="email" name="email" type="email" autoComplete="username" required className={`${inputCls} pl-9`} placeholder="you@f2fnews.com" />
        </div>
      </div>
      <div>
        <label htmlFor="password" className={labelCls}>
          Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input id="password" name="password" type="password" autoComplete="current-password" required className={`${inputCls} pl-9`} placeholder="••••••••" />
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-[#ED101B]">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
        {loading && <Loader2 className="size-4 animate-spin" />}
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
