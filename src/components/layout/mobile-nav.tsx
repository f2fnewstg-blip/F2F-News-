"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import type { NavItem } from "@/components/layout/nav-links";

type MobileNavProps = {
  links: NavItem[];
  categories: NavItem[];
  /** Server-rendered search form */
  search: React.ReactNode;
  /** Server-rendered social links */
  social?: React.ReactNode;
};

export function MobileNav({ links, categories, search, social }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="inline-flex size-10 items-center justify-center rounded-md text-navy hover:bg-light lg:hidden"
        >
          <Menu className="size-6" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-deep/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-white shadow-xl data-[state=open]:animate-in data-[state=open]:slide-in-from-left data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left"
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <Dialog.Title className="text-base font-bold text-navy">Menu</Dialog.Title>
            <Dialog.Close
              aria-label="Close menu"
              className="inline-flex size-9 items-center justify-center rounded-md text-navy hover:bg-light"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>

          <div className="space-y-5 p-4">
            {/* closes the drawer when a search is submitted (navigation happens via next/form) */}
            <div onSubmit={() => setOpen(false)}>{search}</div>

            <nav aria-label="Main">
              <ul className="space-y-0.5">
                {links.map((l) => (
                  <li key={l.href}>
                    <Dialog.Close asChild>
                      <Link
                        href={l.href}
                        className="block rounded-md px-3 py-2.5 text-base font-semibold text-navy hover:bg-light"
                      >
                        {l.label}
                      </Link>
                    </Dialog.Close>
                  </li>
                ))}
              </ul>
            </nav>

            {categories.length > 0 && (
              <nav aria-label="Categories">
                <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-brand">
                  Categories
                </p>
                <ul className="grid grid-cols-2 gap-0.5">
                  {categories.map((c) => (
                    <li key={c.href}>
                      <Dialog.Close asChild>
                        <Link
                          href={c.href}
                          className="block rounded-md px-3 py-2 text-sm font-medium text-body hover:bg-light hover:text-bright"
                        >
                          {c.label}
                        </Link>
                      </Dialog.Close>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            {social}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
