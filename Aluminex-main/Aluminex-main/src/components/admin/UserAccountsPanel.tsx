"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, RefreshCw, UserCheck, UserX, Trash2, Users, LogIn, UserPlus } from "lucide-react";
import { withBasePath } from "@/lib/basePath";

export interface MemberAccount {
  id: string;
  name: string;
  email: string;
  username: string;
  batch: string;
  status: "active" | "disabled";
  createdAt: string;
  lastLoginAt: string | null;
  loginCount: number;
}

export const USERS_UPDATED_EVENT = "alumnex_users_updated";

function fmt(iso: string | null): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? "—"
    : d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** Admin Portal → User Accounts: members who created an account / signed in on the public site. */
export const UserAccountsPanel: React.FC<{ onCountChange?: (n: number) => void; showToast?: (m: string) => void }> = ({
  onCountChange,
  showToast,
}) => {
  const [users, setUsers] = useState<MemberAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  // Keep callbacks in a ref so a re-created parent callback never retriggers the polling effect.
  const cb = useRef({ onCountChange, showToast });
  cb.current = { onCountChange, showToast };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(withBasePath("/api/users"), { cache: "no-store" });
      const data = await res.json();
      if (data?.success && Array.isArray(data.users)) {
        setUsers(data.users);
        cb.current.onCountChange?.(data.users.length);
      }
    } catch {
      cb.current.showToast?.("Could not load user accounts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000); // pick up new sign-ups / sign-ins while the admin is watching
    const onAuthChanged = () => { load(); };
    window.addEventListener("alumnex_auth_changed", onAuthChanged);
    return () => {
      clearInterval(timer);
      window.removeEventListener("alumnex_auth_changed", onAuthChanged);
    };
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => [u.name, u.email, u.username, u.batch].some((v) => (v || "").toLowerCase().includes(q)));
  }, [users, query]);

  const stats = useMemo(() => {
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    return {
      total: users.length,
      newToday: users.filter((u) => new Date(u.createdAt).getTime() >= dayAgo).length,
      activeToday: users.filter((u) => u.lastLoginAt && new Date(u.lastLoginAt).getTime() >= dayAgo).length,
    };
  }, [users]);

  const toggleStatus = async (u: MemberAccount) => {
    const status = u.status === "active" ? "disabled" : "active";
    const token = typeof window !== "undefined" ? sessionStorage.getItem("ppgit_admin_token") : null;
    const res = await fetch(withBasePath("/api/users"), {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}`, "x-admin-token": token } : {}),
      },
      credentials: "same-origin",
      body: JSON.stringify({ id: u.id, status }),
    });
    if (res.ok) {
      cb.current.showToast?.(`${u.name} ${status === "active" ? "enabled" : "disabled"}`);
      load();
    } else {
      cb.current.showToast?.("Failed to update user status (Unauthorized)");
    }
  };

  const remove = async (u: MemberAccount) => {
    if (!window.confirm(`Delete account for ${u.name} (${u.email})? This cannot be undone.`)) return;
    const token = typeof window !== "undefined" ? sessionStorage.getItem("ppgit_admin_token") : null;
    const res = await fetch(withBasePath(`/api/users?id=${encodeURIComponent(u.id)}`), {
      method: "DELETE",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}`, "x-admin-token": token } : {}),
      },
      credentials: "same-origin",
    });
    if (res.ok) {
      cb.current.showToast?.("Account deleted");
      load();
    } else {
      cb.current.showToast?.("Failed to delete account (Unauthorized)");
    }
  };

  const statCards = [
    { label: "Total Accounts", value: stats.total, icon: Users },
    { label: "New (24h)", value: stats.newToday, icon: UserPlus },
    { label: "Signed In (24h)", value: stats.activeToday, icon: LogIn },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {statCards.map((c) => (
          <div key={c.label} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#892C30]/10 text-[#892C30] flex items-center justify-center">
              <c.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900 font-tech">{c.value}</div>
              <div className="text-[11px] text-slate-500 font-medium">{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, username or batch..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#892C30]/20 focus:border-[#892C30] transition-all shadow-xs"
          />
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer self-start shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-tech uppercase text-[11px] font-bold tracking-wider">
              <tr>
                <th className="py-3.5 px-4 whitespace-nowrap min-w-[200px]">Member</th>
                <th className="py-3.5 px-4 whitespace-nowrap min-w-[120px]">Username</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Batch</th>
                <th className="py-3.5 px-4 whitespace-nowrap min-w-[150px]">Account Created</th>
                <th className="py-3.5 px-4 whitespace-nowrap min-w-[150px]">Last Sign-In</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Sign-Ins</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Status</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 font-medium">
                    {loading ? "Loading accounts..." : "No member accounts yet. New sign-ups will appear here."}
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{u.name}</div>
                      <div className="text-[11px] text-slate-500 font-medium">{u.email}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">{u.username}</td>
                    <td className="py-3 px-4 text-center text-slate-600">{u.batch || "—"}</td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{fmt(u.createdAt)}</td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{fmt(u.lastLoginAt)}</td>
                    <td className="py-3 px-4 text-center font-tech font-bold text-slate-900">{u.loginCount}</td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          u.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {u.status === "active" ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleStatus(u)}
                          title={u.status === "active" ? "Disable account" : "Enable account"}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          {u.status === "active" ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(u)}
                          title="Delete account"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
