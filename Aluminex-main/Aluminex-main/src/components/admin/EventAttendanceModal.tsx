"use client";

import React, { useMemo, useState } from "react";
import { X, Search, Star, CheckCircle2, Undo2, Loader2 } from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { EventItem } from "@/lib/adminDataStore";
import { EVENT_ATTENDANCE_STAR_BONUS } from "@/lib/algorithms/scorecardAlgorithm";
import { saveAlumniToSupabase, setEventAttendanceInSupabase } from "@/services/supabaseSync";

interface Props {
  event: EventItem | null;
  alumni: AlumniProfile[];
  onClose: () => void;
  /** Called with the alumnus after the server confirmed the new persisted rating. */
  onAlumnusUpdated: (updated: AlumniProfile) => void;
  showToast: (msg: string) => void;
}

const fmt = (n: number) => n.toFixed(1);

/** Admin: approve (or revoke) event attendance. Each approval adds +0.5 ★ to the alumnus's directory rating. */
export const EventAttendanceModal: React.FC<Props> = ({ event, alumni, onClose, onAlumnusUpdated, showToast }) => {
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alumni
      .filter((a) => (a.approvalStatus || "approved") === "approved")
      .filter((a) => !q || [a.name, a.company, a.batchYear, a.currentRole].some((v) => (v || "").toLowerCase().includes(q)));
  }, [alumni, query]);

  if (!event) return null;

  const isApproved = (a: AlumniProfile) =>
    (a.participatedEvents || []).some(
      (p) =>
        (p.eventId || "").toLowerCase() === event.id.toLowerCase() ||
        (p.eventTitle || "").trim().toLowerCase().replace(/\s+/g, " ") === event.title.trim().toLowerCase().replace(/\s+/g, " ")
    );

  const toggle = async (a: AlumniProfile) => {
    const action = isApproved(a) ? "revoke" : "approve";
    setBusyId(a.id);
    const payload = { id: event.id, title: event.title, date: event.date, type: event.type };
    let res = await setEventAttendanceInSupabase(action, a.id, payload);

    // Profiles created locally may not be in Supabase yet: save the profile first, then retry once.
    if (!res.success && res.code === "ALUMNI_NOT_IN_DATABASE") {
      const saved = await saveAlumniToSupabase(a);
      if (saved) res = await setEventAttendanceInSupabase(action, a.id, payload);
    }

    setBusyId(null);
    if (!res.success || typeof res.starRating !== "number") {
      showToast(res.error || "Could not update attendance. Please try again.");
      return;
    }
    onAlumnusUpdated({
      ...a,
      starRating: res.starRating,
      overallScore: Math.round(res.starRating * 10),
      participatedEvents: res.participatedEvents || a.participatedEvents,
      featured: Boolean(a.featured) || res.starRating >= 10,
    });
    if (res.changed === false) {
      showToast(`${a.name}: already ${action === "approve" ? "approved" : "not approved"} for this event`);
    } else if (action === "approve") {
      showToast(`Approved: ${a.name} +${fmt(EVENT_ATTENDANCE_STAR_BONUS)} ★ → ${fmt(res.starRating)}/10.0`);
    } else {
      showToast(`Revoked: ${a.name} −${fmt(EVENT_ATTENDANCE_STAR_BONUS)} ★ → ${fmt(res.starRating)}/10.0`);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="w-full max-w-xl max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200 shadow-2xl text-slate-800 overflow-hidden">
        <div className="flex items-start justify-between gap-3 p-5 border-b border-slate-200">
          <div className="min-w-0">
            <h3 className="text-base font-bold font-serif text-slate-900">Approve Event Attendance</h3>
            <p className="text-xs text-slate-600 truncate">
              {event.title} • {event.date}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Each approval adds +{fmt(EVENT_ATTENDANCE_STAR_BONUS)} ★ to the alumnus&apos;s directory rating (max 10.0).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-200">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search alumni by name, company, batch..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-base sm:text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
            />
          </div>
        </div>

        <ul className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {list.length === 0 && <li className="p-6 text-center text-xs text-slate-400">No approved alumni found.</li>}
          {list.map((a) => {
            const approved = isApproved(a);
            const busy = busyId === a.id;
            return (
              <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{a.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {a.currentRole} • {a.company} • Batch {a.batchYear}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-tech text-amber-300">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="tabular-nums">{fmt(Number(a.starRating) || 0)}/10.0</span>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => toggle(a)}
                  className={`shrink-0 px-3 py-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                    approved
                      ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 hover:border-rose-300"
                      : "bg-[#892C30] hover:bg-[#6E1E22] text-white shadow-xs"
                  }`}
                >
                  {busy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : approved ? (
                    <Undo2 className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{approved ? "Approved · Revoke" : `Approve +${fmt(EVENT_ATTENDANCE_STAR_BONUS)}★`}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
