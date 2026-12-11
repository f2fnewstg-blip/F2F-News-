import type { UserRole } from "@prisma/client";

/** Display names for the three staff tiers (legacy EDITOR/AUTHOR still map below). */
export const ROLE_LABEL: Record<UserRole, string> = {
  ADMIN: "Owner",
  MANAGER: "Manager",
  EMPLOYEE: "Employee",
  EDITOR: "Editor",
  AUTHOR: "Author",
};

/** Roles offered when creating/editing users in the CMS. */
export const ASSIGNABLE_ROLES: UserRole[] = ["ADMIN", "MANAGER", "EMPLOYEE"];

export type Permission =
  | "news"
  | "news.publish"
  | "news.manage_all"
  | "categories"
  | "videos"
  | "banners"
  | "media"
  | "inquiries"
  | "advertising"
  | "users"
  | "settings";

const OWNER: Permission[] = [
  "news",
  "news.publish",
  "news.manage_all",
  "categories",
  "videos",
  "banners",
  "media",
  "inquiries",
  "advertising",
  "users",
  "settings",
];

const MANAGER: Permission[] = [
  "news",
  "news.publish",
  "news.manage_all",
  "categories",
  "videos",
  "banners",
  "media",
  "inquiries",
  "advertising",
  "users",
];

/** Newsroom staff: write/own news + media only; cannot publish live or manage the site. */
const EMPLOYEE: Permission[] = ["news", "media"];

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  ADMIN: OWNER,
  MANAGER: MANAGER,
  /** Legacy: senior content role without user/settings control. */
  EDITOR: MANAGER.filter((p) => p !== "users"),
  EMPLOYEE,
  AUTHOR: EMPLOYEE,
};

export function can(role: UserRole | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function rolesWith(permission: Permission): UserRole[] {
  return (Object.keys(ROLE_PERMISSIONS) as UserRole[]).filter((role) => can(role, permission));
}

/** Normalize legacy roles into the three public tiers for messaging. */
export function staffTier(role: UserRole): "owner" | "manager" | "employee" {
  if (role === "ADMIN") return "owner";
  if (role === "MANAGER" || role === "EDITOR") return "manager";
  return "employee";
}
