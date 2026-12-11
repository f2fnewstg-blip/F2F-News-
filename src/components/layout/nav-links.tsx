"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string };

type Variant = "main" | "category";

const styles: Record<Variant, { list: string; link: string; active: string; idle: string }> = {
  main: {
    list: "flex items-center gap-1",
    link: "relative rounded-md px-3 py-2 text-sm font-semibold transition-colors",
    active: "text-brand after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-brand",
    idle: "text-navy hover:bg-light hover:text-bright",
  },
  category: {
    list: "flex items-center gap-1 whitespace-nowrap",
    link: "block rounded px-3 py-2 text-[13px] font-semibold transition-colors",
    active: "bg-white text-navy",
    idle: "text-white/90 hover:bg-white/10 hover:text-white",
  },
};

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Static list - used as the Suspense fallback (no active state) and by NavLinks. */
export function NavList({
  items,
  variant,
  pathname,
}: {
  items: NavItem[];
  variant: Variant;
  pathname?: string;
}) {
  const s = styles[variant];
  return (
    <ul className={s.list}>
      {items.map((item) => {
        const active = pathname ? isActive(pathname, item.href) : false;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(s.link, active ? s.active : s.idle)}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function NavLinks({ items, variant }: { items: NavItem[]; variant: Variant }) {
  const pathname = usePathname();
  return <NavList items={items} variant={variant} pathname={pathname} />;
}
