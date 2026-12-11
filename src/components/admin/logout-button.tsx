"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { btnAccent } from "./ui";

export function LogoutButton() {
  return (
    <button type="button" className={btnAccent} onClick={() => signOut({ callbackUrl: "/admin/login" })}>
      <LogOut className="size-4" /> Log out
    </button>
  );
}
