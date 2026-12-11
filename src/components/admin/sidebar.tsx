"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ExternalLink,
  FolderTree,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Newspaper,
  PanelTop,
  Settings,
  Users,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { can, ROLE_LABEL, type Permission } from "@/lib/permissions";
import type { UserRole } from "@prisma/client";

const NAV: { href: string; label: string; icon: typeof LayoutDashboard; permission?: Permission }[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/news", label: "News", icon: Newspaper, permission: "news" },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, permission: "categories" },
  { href: "/admin/videos", label: "Videos", icon: Video, permission: "videos" },
  { href: "/admin/banners", label: "Ad Banners", icon: PanelTop, permission: "banners" },
  { href: "/admin/media", label: "Media", icon: ImageIcon, permission: "media" },
  { href: "/admin/inquiries", label: "Contact Inquiries", icon: Mail, permission: "inquiries" },
  { href: "/admin/advertising-inquiries", label: "Advertising", icon: Megaphone, permission: "advertising" },
  { href: "/admin/users", label: "Users", icon: Users, permission: "users" },
  { href: "/admin/settings", label: "Settings", icon: Settings, permission: "settings" },
];

type Props = { user: { name?: string | null; email?: string | null; role: UserRole } };

export function Sidebar({ user }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((item) => !item.permission || can(user.role, item.permission));
  const roleLabel = ROLE_LABEL[user.role] ?? user.role;

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#071B55] px-4 py-3 text-white md:hidden">
        <span className="font-bold tracking-wide">F2F Admin</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
          className="rounded-md p-1.5 hover:bg-white/10"
        >
          <Menu className="size-6" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setOpen(false)} aria-hidden />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#071B55] text-white transition-transform md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-4">
          <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/f2f-logo.png" alt="F2F News" className="size-16 max-w-none object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold leading-tight">F2F News Channel</p>
            <p className="text-[11px] tracking-widest text-white/60">ADMIN CMS</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
            className="rounded-md p-1 hover:bg-white/10 md:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg border-l-4 px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "border-[#ED101B] bg-white/10 text-white"
                    : "border-transparent text-white/70 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4">
          <Link href="/" target="_blank" className="flex items-center gap-2 text-xs text-white/70 hover:text-white">
            <ExternalLink className="size-4" /> View website
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name ?? "User"}</p>
            <p className="truncate text-xs text-white/60">
              {user.email} · {roleLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#ED101B] px-3 py-2 text-sm font-semibold hover:bg-[#c90d17]"
          >
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </aside>
    </>
  );
}
