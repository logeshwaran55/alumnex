"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import {
  ContentCategory,
  CATEGORY_LABELS,
  MyContentItem,
  createContent,
  updateContent,
  isUserLoggedIn,
  OPEN_LOGIN_EVENT,
} from "@/lib/userContent";

type FieldType = "text" | "textarea" | "select" | "email" | "url";
interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  min?: number;
  max?: number;
  rows?: number;
  help?: string;
}

const NEWS_CATEGORIES = ["Placement", "Endowment", "Accreditation", "Innovation", "Campus Life"];
const EVENT_TYPES = ["Reunion", "Tech Talk / Webinar", "City Meet"];
const ARTICLE_DOMAINS = ["DeepTech & AI", "FinTech & Scale", "Core Engineering & Automotive", "Cloud Infra", "Biosensors & Biotech", "Aerospace & Defence", "Cybersecurity"];
const PROFILE_DOMAINS = ["DeepTech / AI", "Enterprise SaaS", "Core Engineering & Automotive", "FinTech", "Semiconductors", "Aerospace"];

const FIELDS: Record<ContentCategory, Field[]> = {
  news: [
    { key: "title", label: "Headline", type: "text", required: true, min: 5, max: 200, placeholder: "e.g. PPGIT signs AI research MoU with industry partner" },
    { key: "category", label: "Category", type: "select", required: true, options: NEWS_CATEGORIES },
    { key: "summary", label: "Summary", type: "textarea", required: true, min: 20, max: 1200, rows: 5, placeholder: "What happened, who is involved, and why it matters..." },
    { key: "imageUrl", label: "Image URL (optional)", type: "url", max: 500, placeholder: "https://...", help: "Use a public https image link. Leave empty for the default campus photo." },
  ],
  event: [
    { key: "title", label: "Event title", type: "text", required: true, min: 5, max: 200, placeholder: "e.g. Batch of 2016 Decennial Reunion" },
    { key: "type", label: "Event type", type: "select", required: true, options: EVENT_TYPES },
    { key: "date", label: "Date", type: "text", required: true, min: 3, max: 64, placeholder: "e.g. December 14, 2026" },
    { key: "time", label: "Time", type: "text", max: 64, placeholder: "e.g. 5:00 PM IST" },
    { key: "location", label: "Location", type: "text", max: 160, placeholder: "e.g. PPGIT Auditorium, Saravanampatti" },
    { key: "organizer", label: "Organizer", type: "text", max: 160, placeholder: "Your name or association" },
    { key: "featuredGuest", label: "Featured guest (optional)", type: "text", max: 160 },
    { key: "description", label: "Description", type: "textarea", required: true, min: 20, max: 2000, rows: 5 },
  ],
  article: [
    { key: "title", label: "Article title", type: "text", required: true, min: 5, max: 200 },
    { key: "domain", label: "Domain", type: "select", required: true, options: ARTICLE_DOMAINS },
    { key: "authorName", label: "Author name", type: "text", required: true, min: 2, max: 120 },
    { key: "authorRole", label: "Role / designation", type: "text", max: 120 },
    { key: "authorBatch", label: "Batch", type: "text", max: 32, placeholder: "e.g. PPGIT '18" },
    { key: "abstract", label: "Abstract", type: "textarea", required: true, min: 20, max: 800, rows: 4 },
    { key: "content", label: "Full content (optional)", type: "textarea", max: 20000, rows: 8 },
    { key: "tags", label: "Tags (comma separated)", type: "text", max: 200, placeholder: "Research, Engineering, Innovation" },
  ],
  tribute: [
    { key: "professorName", label: "Professor / staff name", type: "text", required: true, min: 3, max: 120 },
    { key: "professorTitle", label: "Title", type: "text", max: 120, placeholder: "e.g. Professor & HOD" },
    { key: "department", label: "Department", type: "text", max: 120 },
    { key: "authorName", label: "Your name", type: "text", required: true, min: 2, max: 120 },
    { key: "authorBatch", label: "Your batch", type: "text", max: 32 },
    { key: "authorDegree", label: "Degree", type: "text", max: 120 },
    { key: "authorCompany", label: "Company", type: "text", max: 120 },
    { key: "tributeStory", label: "Tribute story", type: "textarea", required: true, min: 30, max: 5000, rows: 7 },
    { key: "tags", label: "Tags (comma separated)", type: "text", max: 200, placeholder: "PPGITPride" },
  ],
  alumni: [
    { key: "name", label: "Full name", type: "text", required: true, min: 2, max: 120 },
    { key: "email", label: "Email address", type: "email", required: true, max: 160 },
    { key: "currentRole", label: "Current role", type: "text", max: 120 },
    { key: "company", label: "Company", type: "text", max: 120 },
    { key: "degree", label: "Degree / department", type: "text", max: 120 },
    { key: "batchYear", label: "Batch year", type: "text", max: 32 },
    { key: "location", label: "Location", type: "text", max: 120 },
    { key: "domain", label: "Professional domain", type: "select", options: PROFILE_DOMAINS },
    { key: "linkedinUrl", label: "LinkedIn URL (optional)", type: "url", max: 300 },
    { key: "bio", label: "About you", type: "textarea", max: 4000, rows: 5 },
  ],
};

const DEFAULTS: Record<ContentCategory, Record<string, string>> = {
  news: { category: NEWS_CATEGORIES[0] },
  event: { type: EVENT_TYPES[0] },
  article: { domain: ARTICLE_DOMAINS[0] },
  tribute: {},
  alumni: { domain: PROFILE_DOMAINS[0] },
};

interface Props {
  isOpen: boolean;
  category: ContentCategory;
  /** when set, the form edits this item (own content only) instead of creating a new one */
  editing?: MyContentItem | null;
  onClose: () => void;
  onSaved?: () => void;
}

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#892C30] focus:ring-2 focus:ring-[#892C30]/20";

/** One form for creating and editing user content in the News, Events, Articles, Tributes and Alumni categories. */
export const ContentFormModal: React.FC<Props> = ({ isOpen, category, editing, onClose, onSaved }) => {
  const fields = FIELDS[category];
  const initial = useMemo(() => {
    const base: Record<string, string> = { ...DEFAULTS[category] };
    if (editing) for (const f of fields) base[f.key] = String(editing.fields?.[f.key] ?? base[f.key] ?? "");
    return base;
  }, [category, editing, fields]);

  const [values, setValues] = useState<Record<string, string>>(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setValues(initial);
    setError("");
    setDone(null);
    // Uploading needs an account: ask for login instead of showing the form
    if (!isUserLoggedIn()) {
      window.dispatchEvent(new Event(OPEN_LOGIN_EVENT));
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initial]);

  const validate = (): string | null => {
    for (const f of fields) {
      const v = (values[f.key] || "").trim();
      if (f.required && !v) return `${f.label} is required.`;
      if (v && f.min && v.length < f.min) return `${f.label} must be at least ${f.min} characters.`;
      if (v && f.max && v.length > f.max) return `${f.label} must be at most ${f.max} characters.`;
      if (v && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Please enter a valid email address.";
      if (v && f.type === "url" && !/^https?:\/\/\S+$/i.test(v)) return `${f.label} must start with http:// or https://`;
    }
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError("");
    const payload: Record<string, unknown> = {};
    for (const f of fields) payload[f.key] = (values[f.key] || "").trim();
    const res = editing ? await updateContent(category, editing.id, payload) : await createContent(category, payload);
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Could not save. Please try again.");
      return;
    }
    setDone(res.data?.message || "Saved. It will appear publicly once an admin approves it.");
    onSaved?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[90] overflow-y-auto">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" />
          <div className="min-h-full flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-left"
              role="dialog"
              aria-modal="true"
              aria-label={`${editing ? "Edit" : "Add"} ${CATEGORY_LABELS[category]}`}
            >
              <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-gradient-to-r from-[#0F172A] to-[#0F172A] text-white">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#CBD5E1]">{CATEGORY_LABELS[category]}</p>
                  <h3 className="text-base sm:text-lg font-bold">{editing ? "Edit your submission" : "Add new content"}</h3>
                </div>
                <button type="button" onClick={onClose} aria-label="Close" className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {done ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#FDF4F4] flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-[#6E1E22]" />
                  </div>
                  <p className="text-base font-bold text-[#0F172A]">Submitted successfully</p>
                  <p className="text-sm text-slate-600">{done}</p>
                  <button type="button" onClick={onClose} className="mt-2 px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#6E1E22] text-white text-sm font-bold cursor-pointer transition-colors">
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="p-5 sm:p-6 space-y-3.5 max-h-[72vh] overflow-y-auto" noValidate>
                  {error && (
                    <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}
                  {fields.map((f) => (
                    <div key={f.key}>
                      <label htmlFor={`cf-${f.key}`} className="block text-xs font-bold text-slate-800 mb-1">
                        {f.label}
                        {f.required && <span className="text-[#6E1E22]"> *</span>}
                      </label>
                      {f.type === "textarea" ? (
                        <textarea id={`cf-${f.key}`} rows={f.rows || 4} value={values[f.key] || ""} placeholder={f.placeholder} maxLength={f.max} onChange={(e) => setValues((p) => ({ ...p, [f.key]: e.target.value }))} className={inputCls} />
                      ) : f.type === "select" ? (
                        <select id={`cf-${f.key}`} value={values[f.key] || ""} onChange={(e) => setValues((p) => ({ ...p, [f.key]: e.target.value }))} className={`${inputCls} cursor-pointer`}>
                          {f.options?.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      ) : (
                        <input id={`cf-${f.key}`} type={f.type} value={values[f.key] || ""} placeholder={f.placeholder} maxLength={f.max} onChange={(e) => setValues((p) => ({ ...p, [f.key]: e.target.value }))} className={inputCls} />
                      )}
                      {f.help && <p className="mt-1 text-[11px] text-slate-500">{f.help}</p>}
                    </div>
                  ))}
                  <p className="text-[11px] text-slate-500">Your submission is reviewed by an admin before it appears publicly.</p>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer">
                      Cancel
                    </button>
                    <button type="submit" disabled={busy} className="px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#6E1E22] text-white text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-60">
                      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      <span>{busy ? "Saving..." : editing ? "Save changes" : "Submit for approval"}</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
