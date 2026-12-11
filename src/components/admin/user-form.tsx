"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { Loader2, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/fetcher";
import { ASSIGNABLE_ROLES, ROLE_LABEL } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { DeleteButton } from "./delete-button";
import { StatusBadge } from "./status-badge";
import { btnAccent, btnGhost, btnPrimary, btnSecondary, cardCls, cardPad, inputCls, labelCls, tdCls, thCls } from "./ui";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isactive: boolean;
  createdat: string;
  _count?: { articles: number };
};

type FormState = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isactive: boolean;
};

function roleChoices(currentUserRole: UserRole, editingRole?: UserRole): UserRole[] {
  const base =
    currentUserRole === "ADMIN"
      ? [...ASSIGNABLE_ROLES]
      : (["MANAGER", "EMPLOYEE"] as UserRole[]);

  // Keep showing a legacy role while editing so it isn't wiped by accident.
  if (editingRole && !base.includes(editingRole)) {
    return [...base, editingRole];
  }
  return base;
}

function UserEditor({
  user,
  currentUserRole,
  onDone,
  onCancel,
}: {
  user?: UserRow;
  currentUserRole: UserRole;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState<FormState>({
    name: user?.name ?? "",
    email: user?.email ?? "",
    password: "",
    role: user?.role ?? "EMPLOYEE",
    isactive: user?.isactive ?? true,
  });
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setF((prev) => ({ ...prev, [key]: value }));
  const choices = roleChoices(currentUserRole, user?.role);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user && f.password.length < 8) {
      return void toast.error("Password must be at least 8 characters");
    }
    setSaving(true);
    try {
      await api(user ? `/api/admin/users/${user.id}` : "/api/admin/users", {
        method: user ? "PATCH" : "POST",
        json: {
          name: f.name,
          email: f.email,
          role: f.role,
          isactive: f.isactive,
          ...(f.password ? { password: f.password } : user ? {} : { password: f.password }),
        },
      });
      toast.success(user ? "User updated" : "User created");
      onDone();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save user");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className={`${cardPad} space-y-4`}>
      <h2 className="text-base font-bold text-[#071B55]">{user ? "Edit user" : "Add user"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="u-name" className={labelCls}>
            Name <span className="text-[#ED101B]">*</span>
          </label>
          <input
            id="u-name"
            value={f.name}
            onChange={(e) => set("name", e.target.value)}
            required
            minLength={2}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="u-email" className={labelCls}>
            Email <span className="text-[#ED101B]">*</span>
          </label>
          <input
            id="u-email"
            type="email"
            value={f.email}
            onChange={(e) => set("email", e.target.value)}
            required
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="u-role" className={labelCls}>
            Role
          </label>
          <select
            id="u-role"
            value={f.role}
            onChange={(e) => set("role", e.target.value as FormState["role"])}
            className={inputCls}
          >
            {choices.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABEL[role]}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">
            Owner = full access · Manager = site ops without settings · Employee = news & media drafts
          </p>
        </div>
        <div>
          <label htmlFor="u-pass" className={labelCls}>
            {user ? "New password (optional)" : "Password"} {!user && <span className="text-[#ED101B]">*</span>}
          </label>
          <input
            id="u-pass"
            type="password"
            value={f.password}
            onChange={(e) => set("password", e.target.value)}
            minLength={user ? undefined : 8}
            required={!user}
            placeholder={user ? "Leave blank to keep current" : "Min 8 characters"}
            className={inputCls}
          />
        </div>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={f.isactive}
          onChange={(e) => set("isactive", e.target.checked)}
          className="size-4 accent-[#ED101B]"
        />
        Active account
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : null}
          {user ? "Save changes" : "Create user"}
        </button>
        <button type="button" onClick={onCancel} className={btnSecondary}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function UserManager({
  users,
  currentUserId,
  currentUserRole,
}: {
  users: UserRow[];
  currentUserId: string;
  currentUserRole: UserRole;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editing, setEditing] = useState<UserRow | undefined>();
  const isOwner = currentUserRole === "ADMIN";

  function refresh() {
    setMode("list");
    setEditing(undefined);
    router.refresh();
  }

  function canEditRow(u: UserRow) {
    if (isOwner) return true;
    return u.role !== "ADMIN";
  }

  if (mode === "create" || mode === "edit") {
    return (
      <UserEditor
        user={mode === "edit" ? editing : undefined}
        currentUserRole={currentUserRole}
        onDone={refresh}
        onCancel={() => {
          setMode("list");
          setEditing(undefined);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            setEditing(undefined);
            setMode("create");
          }}
          className={btnAccent}
        >
          <Plus className="size-4" /> Add user
        </button>
      </div>

      <div className={`${cardCls} overflow-x-auto`}>
        <table className="min-w-full">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={thCls}>Name</th>
              <th className={thCls}>Email</th>
              <th className={thCls}>Role</th>
              <th className={thCls}>Articles</th>
              <th className={thCls}>Status</th>
              <th className={thCls}>Joined</th>
              <th className={thCls}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 last:border-0">
                <td className={`${tdCls} font-semibold`}>{u.name}</td>
                <td className={tdCls}>{u.email}</td>
                <td className={tdCls}>{ROLE_LABEL[u.role] ?? u.role}</td>
                <td className={tdCls}>{u._count?.articles ?? 0}</td>
                <td className={tdCls}>
                  <StatusBadge
                    status={u.isactive ? "ACTIVE" : "INACTIVE"}
                    label={u.isactive ? "Active" : "Inactive"}
                  />
                </td>
                <td className={tdCls}>{formatDate(u.createdat)}</td>
                <td className={tdCls}>
                  {canEditRow(u) ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${u.name}`}
                        onClick={() => {
                          setEditing(u);
                          setMode("edit");
                        }}
                        className={`${btnGhost} px-2! py-1.5!`}
                      >
                        <Pencil className="size-4" />
                      </button>
                      {u.id !== currentUserId && (
                        <DeleteButton url={`/api/admin/users/${u.id}`} label={u.name} onDeleted={refresh} />
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Owner only</span>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={7} className={`${tdCls} text-center text-slate-500`}>
                  No users yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
