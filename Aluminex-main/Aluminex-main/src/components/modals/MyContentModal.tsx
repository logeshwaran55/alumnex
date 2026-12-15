"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Pencil, Trash2, Loader2, Inbox, Clock, CheckCircle2, XCircle } from "lucide-react";
import { CATEGORY_LABELS, ContentCategory, MyContentItem, deleteContent, listMyContent, isUserLoggedIn, OPEN_LOGIN_EVENT } from "@/lib/userContent";

interface Props {
  isOpen: boolean;
  category: ContentCategory;
  onClose: () => void;
  onEdit: (item: MyContentItem) => void;
  /** bump to reload the list after a create/edit elsewhere */
  refreshKey?: number;
}

const STATUS = {
  pending: { label: "Pending approval", cls: "bg-amber-50 text-amber-800 border-amber-200", Icon: Clock },
  approved: { label: "Live", cls: "bg-emerald-50 text-[#14213D] border-[#CBD5E1]", Icon: CheckCircle2 },
  rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200", Icon: XCircle },
} as const;

/** The logged-in user's own submissions in one category, with Edit and Delete (own content only). */
export const MyContentModal: React.FC<Props> = ({ isOpen, category, onClose, onEdit, refreshKey }) => {
  const [items, setItems] = useState<MyContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await listMyContent(category);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Could not load your submissions.");
      return;
    }
    setItems(res.data?.items || []);
  }, [category]);

  useEffect(() => {
    if (!isOpen) return;
    if (!isUserLoggedIn()) {
      window.dispatchEvent(new Event(OPEN_LOGIN_EVENT));
      onClose();
      return;
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, load, refreshKey]);

  const remove = async (item: MyContentItem) => {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    setBusyId(item.id);
    const res = await deleteContent(category, item.id);
    setBusyId(null);
    if (!res.ok) {
      setError(res.error || "Could not delete.");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[85] overflow-y-auto">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" />
          <div className="min-h-full flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-left"
              role="dialog"
              aria-modal="true"
              aria-label={`My ${CATEGORY_LABELS[category]} submissions`}
            >
              <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-gradient-to-r from-[#202938] to-[#202938] text-white">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#CBD5E1]">{CATEGORY_LABELS[category]}</p>
                  <h3 className="text-base sm:text-lg font-bold">My submissions</h3>
                </div>
                <button type="button" onClick={onClose} aria-label="Close" className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-3 max-h-[70vh] overflow-y-auto">
                {error && <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{error}</div>}
                {loading && (
                  <div className="py-8 text-center text-slate-500 text-sm flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading...
                  </div>
                )}
                {!loading && !error && items.length === 0 && (
                  <div className="py-10 text-center text-slate-500 text-sm">
                    <Inbox className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                    You have not submitted anything here yet.
                  </div>
                )}
                {items.map((item) => {
                  const st = STATUS[item.status] || STATUS.pending;
                  return (
                    <div key={item.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.cls}`}>
                          <st.Icon className="w-3 h-3" /> {st.label}
                        </span>
                        <p className="mt-1.5 text-sm font-bold text-[#202938] break-words">{item.title}</p>
                        <p className="text-[11px] text-slate-500 break-words">{item.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button type="button" onClick={() => onEdit(item)} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer" title="Edit" aria-label={`Edit ${item.title}`}>
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" disabled={busyId === item.id} onClick={() => remove(item)} className="p-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 cursor-pointer disabled:opacity-50" title="Delete" aria-label={`Delete ${item.title}`}>
                          {busyId === item.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
