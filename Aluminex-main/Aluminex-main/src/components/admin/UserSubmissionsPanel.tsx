"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, XCircle, RefreshCw, Loader2, Inbox, AlertTriangle, Database } from "lucide-react";
import { withBasePath } from "@/lib/basePath";
import { CATEGORY_LABELS, ContentCategory } from "@/lib/userContent";

interface Submission {
  category: ContentCategory;
  id: string;
  title: string;
  subtitle: string;
  status: "pending" | "approved" | "rejected";
  submittedAt?: string;
  ownerName: string;
  summary: string;
}

interface Props {
  showToast: (msg: string) => void;
  onPendingChange?: (n: number) => void;
}

const FILTERS = [
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "all", label: "All" },
];

/** Admin Portal → User Submissions: approve / reject content uploaded by logged-in users in the five categories. */
export const UserSubmissionsPanel: React.FC<Props> = ({ showToast, onPendingChange }) => {
  const [items, setItems] = useState<Submission[]>([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [migrated, setMigrated] = useState(true);
  const [setupBusy, setSetupBusy] = useState(false);
  const [setupNote, setSetupNote] = useState<{ text: string; editorUrl?: string } | null>(null);
  const cb = useRef({ showToast, onPendingChange });
  cb.current = { showToast, onPendingChange };

  const authHeaders = (): Record<string, string> => {
    const token = typeof window !== "undefined" ? sessionStorage.getItem("ppgit_admin_token") : null;
    return { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}`, "x-admin-token": token } : {}) };
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(withBasePath(`/api/admin/content-review?status=${status}`), { headers: authHeaders(), cache: "no-store" });
      const data = await res.json();
      if (data?.success) {
        setMigrated(Boolean(data.migrated));
        setItems(data.items || []);
        if (status === "pending") cb.current.onPendingChange?.((data.items || []).length);
      }
    } catch {
      cb.current.showToast("Could not load user submissions.");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const moderate = async (item: Submission, action: "approve" | "reject") => {
    setBusy(item.id);
    try {
      const res = await fetch(withBasePath("/api/admin/content-review"), {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ category: item.category, id: item.id, action }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) throw new Error(data?.error || "Could not update the submission.");
      cb.current.showToast(action === "approve" ? `Approved: ${item.title}` : `Rejected: ${item.title}`);
      await load();
    } catch (err: any) {
      cb.current.showToast(err.message || "Could not update the submission.");
    } finally {
      setBusy(null);
    }
  };

  const setupDatabase = async () => {
    setSetupBusy(true);
    setSetupNote(null);
    try {
      const res = await fetch(withBasePath("/api/admin/content-review"), { method: "PUT", headers: authHeaders() });
      const data = await res.json().catch(() => null);
      if (data?.success) {
        cb.current.showToast(data.message || "Database set up.");
        await load();
        return;
      }
      if (data?.code === "NO_ACCESS_TOKEN" && data.sql) {
        let copied = false;
        try {
          await navigator.clipboard.writeText(data.sql);
          copied = true;
        } catch {
          // clipboard unavailable
        }
        setSetupNote({
          text: copied ? "SQL copied. Paste it in the Supabase SQL editor, press Run, then press Refresh." : "Run supabase_user_content_migration.sql in the Supabase SQL editor, then press Refresh.",
          editorUrl: data.editorUrl,
        });
        return;
      }
      setSetupNote({ text: data?.error || "Setup failed. Please try again.", editorUrl: data?.editorUrl });
    } catch {
      setSetupNote({ text: "Could not reach the server." });
    } finally {
      setSetupBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {!migrated && (
        <div role="alert" className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Database update needed</p>
            <p className="text-amber-300/90 mt-0.5">
              User uploads need ownership and approval columns plus Row Level Security. Run <strong>supabase_user_content_migration.sql</strong> once.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={setupDatabase}
                disabled={setupBusy}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0F172A] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                {setupBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
                <span>{setupBusy ? "Setting up..." : "Set up database"}</span>
              </button>
              {setupNote?.editorUrl && (
                <a href={setupNote.editorUrl} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-xl border border-amber-500/40 text-amber-200 hover:bg-amber-500/10 text-xs font-semibold">
                  Open Supabase SQL editor
                </a>
              )}
            </div>
            {setupNote && <p className="mt-2 text-amber-100">{setupNote.text}</p>}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatus(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${status === f.id ? "bg-[#892C30] text-white shadow-2xs" : "text-slate-600 hover:text-slate-900 font-semibold"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-2xs text-xs font-semibold flex items-center gap-1.5 cursor-pointer self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="space-y-3">
        {items.length === 0 && (
          <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center text-slate-500 shadow-xs text-xs">
            <Inbox className="w-6 h-6 mx-auto mb-2 text-slate-400" />
            {loading ? "Loading submissions..." : "No submissions in this view."}
          </div>
        )}
        {items.map((it) => (
          <div key={`${it.category}-${it.id}`} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#892C30]/10 text-[#892C30] border border-[#892C30]/20">
                  {CATEGORY_LABELS[it.category]}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    it.status === "approved" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : it.status === "rejected" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  {it.status}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 break-words">{it.title}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{it.subtitle}</p>
              {it.summary && <p className="text-xs text-slate-600 mt-2 line-clamp-3 break-words">{it.summary}</p>}
              <p className="text-[11px] text-slate-400 mt-2">
                By {it.ownerName}
                {it.submittedAt ? ` • ${new Date(it.submittedAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {it.status !== "approved" && (
                <button
                  type="button"
                  disabled={busy === it.id}
                  onClick={() => moderate(it, "approve")}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {busy === it.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Approve</span>
                </button>
              )}
              {it.status !== "rejected" && (
                <button
                  type="button"
                  disabled={busy === it.id}
                  onClick={() => moderate(it, "reject")}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
