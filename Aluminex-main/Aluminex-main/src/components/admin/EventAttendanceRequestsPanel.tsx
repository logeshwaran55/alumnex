"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Award,
  AlertTriangle,
  Calendar,
  Mail,
  Building2,
  User,
  Loader2,
  RefreshCw,
  Sparkles,
  Link as LinkIcon,
  Filter,
  X,
  Star,
  Trash2,
} from "lucide-react";
import { EventAttendanceRequest, AttendanceRequestStatus, AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";
import { fireCelebrationConfetti } from "@/lib/confetti";
import { EVENT_ATTENDANCE_STAR_BONUS } from "@/lib/algorithms/scorecardAlgorithm";

interface Props {
  alumniList: AlumniProfile[];
  onAlumnusUpdated?: (alumnus: AlumniProfile) => void;
  showToast: (msg: string) => void;
  onPendingCountChange?: (count: number) => void;
}

export const EventAttendanceRequestsPanel: React.FC<Props> = ({
  alumniList,
  onAlumnusUpdated,
  showToast,
  onPendingCountChange,
}) => {
  const [requests, setRequests] = useState<EventAttendanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  // Database readiness reported by the API (tables + profile email column)
  // One-click creation of the attendance tables in Supabase
  const [setupBusy, setSetupBusy] = useState(false);
  const [setupNote, setSetupNote] = useState<{ text: string; editorUrl?: string } | null>(null);
  const [dbStatus, setDbStatus] = useState<{ tableExists: boolean; emailColumnReady: boolean; fromSupabase: boolean } | null>(null);

  // Detail Modal State
  const [selectedRequest, setSelectedRequest] = useState<EventAttendanceRequest | null>(null);
  const [selectedAlumniOverride, setSelectedAlumniOverride] = useState<string>("");
  const [adminNotesInput, setAdminNotesInput] = useState<string>("");

  const getAdminAuthHeaders = () => {
    const token = typeof window !== "undefined" ? sessionStorage.getItem("ppgit_admin_token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}`, "x-admin-token": token } : {}),
    };
  };

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(withBasePath("/api/admin/attendance-requests"), {
        headers: getAdminAuthHeaders(),
        cache: "no-store",
      });
      const data = await res.json();
      if (data?.success && Array.isArray(data.requests)) {
        setRequests(data.requests);
        setDbStatus({
          tableExists: Boolean(data.tableExists),
          emailColumnReady: data.emailColumnReady !== false,
          fromSupabase: Boolean(data.fromSupabase),
        });
        const pendingCount = data.requests.filter((r: EventAttendanceRequest) => r.status === "Pending").length;
        onPendingCountChange?.(pendingCount);
      }
    } catch {
      showToast("Could not load attendance requests.");
    } finally {
      setLoading(false);
    }
  }, [showToast, onPendingCountChange]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const filteredRequests = useMemo(() => {
    let list = requests;
    if (statusFilter !== "all") {
      list = list.filter((r) => r.status.toLowerCase() === statusFilter.toLowerCase());
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((r) =>
        [r.fullName, r.email, r.eventName, r.collegeName].some((v) =>
          (v || "").toLowerCase().includes(q)
        )
      );
    }
    return list;
  }, [requests, statusFilter, query]);

  const stats = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === "Pending").length,
      approved: requests.filter((r) => r.status === "Approved").length,
      rejected: requests.filter((r) => r.status === "Rejected").length,
    };
  }, [requests]);

  // Approval is only possible for a verified match: the server checks BOTH name and email against the profile.
  const isVerified = (req: EventAttendanceRequest) => req.verification?.status === "verified";

  const findMatchedAlumni = (req: EventAttendanceRequest): AlumniProfile | undefined => {
    const profileId = req.verification?.profileId || req.alumniId;
    return profileId ? alumniList.find((a) => a.id === profileId) : undefined;
  };

  const handleApprove = async (req: EventAttendanceRequest, overrideId?: string) => {
    // Without an explicit manual link, the name AND email must match an alumni profile
    if (!overrideId && !isVerified(req)) {
      showToast(`Cannot approve: ${req.verification?.message || "name and email must match an alumni profile."} Open Details to link a profile.`);
      openReviewModal(req);
      return;
    }
    const targetAlumniId = overrideId || req.verification?.profileId || req.alumniId || "";

    setActionBusyId(req.id);
    try {
      const res = await fetch(withBasePath("/api/admin/attendance-requests"), {
        method: "POST",
        headers: getAdminAuthHeaders(),
        body: JSON.stringify({
          action: "approve",
          requestId: req.id,
          overrideAlumniId: overrideId || undefined,
          adminNotes: adminNotesInput || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Approval failed.");
      }

      showToast(data.message || "Attendance approved successfully (+0.5★ awarded)");
      fireCelebrationConfetti();

      // Dispatch directory update event so public directory immediately updates
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("alumnex_directory_updated"));
        window.dispatchEvent(new Event("alumnex_data_sync"));
      }

      // Update alumni list in state if provided
      if (typeof data.newRating === "number" && onAlumnusUpdated) {
        const targetAlum = alumniList.find((a) => a.id === targetAlumniId);
        if (targetAlum) {
          onAlumnusUpdated({
            ...targetAlum,
            starRating: data.newRating,
            overallScore: Math.round(data.newRating * 10),
            featured: Boolean(targetAlum.featured) || data.newRating >= 10.0,
          });
        }
      }

      setSelectedRequest(null);
      setSelectedAlumniOverride("");
      setAdminNotesInput("");
      loadRequests();
    } catch (err: any) {
      showToast(err.message || "Failed to approve request.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleReject = async (req: EventAttendanceRequest) => {
    if (!window.confirm(`Reject attendance request from "${req.fullName}" for "${req.eventName}"?`)) {
      return;
    }

    setActionBusyId(req.id);
    try {
      const res = await fetch(withBasePath("/api/admin/attendance-requests"), {
        method: "POST",
        headers: getAdminAuthHeaders(),
        body: JSON.stringify({
          action: "reject",
          requestId: req.id,
          adminNotes: adminNotesInput || "Rejected by administrator.",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Rejection failed.");
      }

      showToast(`Rejected request for ${req.fullName}`);
      setSelectedRequest(null);
      setAdminNotesInput("");
      loadRequests();
    } catch (err: any) {
      showToast(err.message || "Failed to reject request.");
    } finally {
      setActionBusyId(null);
    }
  };

  // Permanently delete a REJECTED request (the server refuses Pending/Approved ones)
  const handleDeleteRejected = async (req: EventAttendanceRequest) => {
    if (req.status !== "Rejected") return;
    if (
      !window.confirm(
        `Permanently delete the rejected attendance request from "${req.fullName}" for "${req.eventName}"?\n\nThis cannot be undone.`
      )
    ) {
      return;
    }

    setActionBusyId(req.id);
    try {
      const res = await fetch(withBasePath(`/api/admin/attendance-requests?id=${encodeURIComponent(req.id)}`), {
        method: "DELETE",
        headers: getAdminAuthHeaders(),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Could not delete the request.");
      }
      showToast("Rejected request deleted permanently.");
      if (selectedRequest?.id === req.id) setSelectedRequest(null);
      loadRequests(); // refreshes the table, KPI counters and the pending badge
    } catch (err: any) {
      showToast(err.message || "Could not delete the request.");
    } finally {
      setActionBusyId(null);
    }
  };

  // Creates the missing attendance tables/columns in Supabase (server runs supabase_attendance_migration.sql)
  const handleCreateTables = async () => {
    setSetupBusy(true);
    setSetupNote(null);
    try {
      const res = await fetch(withBasePath("/api/admin/attendance-setup"), {
        method: "POST",
        headers: getAdminAuthHeaders(),
      });
      const data = await res.json().catch(() => null);

      if (data?.success) {
        showToast(data.message || "Attendance tables created in Supabase.");
        await loadRequests();
        return;
      }

      if (data?.code === "NO_ACCESS_TOKEN" && data.sql) {
        // No token configured on the server: hand the admin the SQL for the Supabase SQL editor
        let copied = false;
        try {
          await navigator.clipboard.writeText(data.sql);
          copied = true;
        } catch {
          // clipboard unavailable
        }
        setSetupNote({
          text: copied
            ? "SQL copied. Open the Supabase SQL editor, paste it and press Run, then come back and press Refresh."
            : "Open the Supabase SQL editor and run supabase_attendance_migration.sql (from the project folder), then press Refresh.",
          editorUrl: data.editorUrl,
        });
        return;
      }

      setSetupNote({ text: data?.error || "Could not create the tables. Please try again.", editorUrl: data?.editorUrl });
    } catch {
      setSetupNote({ text: "Could not reach the server. Please try again." });
    } finally {
      setSetupBusy(false);
    }
  };

  const openReviewModal = (req: EventAttendanceRequest) => {
    setSelectedRequest(req);
    setSelectedAlumniOverride("");
    setAdminNotesInput(req.adminNotes || "");
  };

  return (
    <div className="space-y-6">
      {/* Top Section Header & KPI Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold font-tech mb-2">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Event Attendance Rewards</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-slate-900">
            Event Attendance Requests
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Review alumni submissions. Approvals award exactly <strong className="text-amber-300">+0.5 ★</strong> to the verified alumnus directory profile.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRequests}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-2xs text-xs font-bold transition-all cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Submissions</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats.total}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 shadow-xs">
          <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">Pending Review</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-0.5">{stats.pending}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 shadow-xs">
          <div className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Approved (+0.5★)</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-0.5">{stats.approved}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 shadow-xs">
          <div className="text-[11px] font-bold text-rose-800 uppercase tracking-wider">Rejected</div>
          <div className="text-2xl font-extrabold text-rose-700 mt-0.5">{stats.rejected}</div>
        </div>
      </div>

      {dbStatus && (!dbStatus.tableExists || !dbStatus.emailColumnReady) && (
        <div role="alert" className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Database update needed</p>
            <p className="text-amber-300/90 mt-0.5">
              {!dbStatus.tableExists && "Attendance requests are not being stored in Supabase yet. "}
              {!dbStatus.emailColumnReady && "Alumni profile emails are kept in a temporary server file until the migration runs (add each alumnus email in Alumni Directory, Edit, so requests can match). "}
              Run <strong>supabase_attendance_migration.sql</strong> once in the Supabase SQL editor,
              then add each alumnus email in Alumni Directory, Edit.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCreateTables}
                disabled={setupBusy}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0F172A] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                {setupBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{setupBusy ? "Creating tables..." : "Create attendance tables"}</span>
              </button>
              {setupNote?.editorUrl && (
                <a
                  href={setupNote.editorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl border border-amber-500/40 text-amber-200 hover:bg-amber-500/10 text-xs font-semibold transition-colors"
                >
                  Open Supabase SQL editor
                </a>
              )}
            </div>
            {setupNote && <p className="mt-2 text-amber-100">{setupNote.text}</p>}
          </div>
        </div>
      )}

      {/* Controls Bar: Search & Status Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, event title, college..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#892C30]"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto shrink-0">
          {[
            { id: "all", label: "All" },
            { id: "Pending", label: `Pending (${stats.pending})` },
            { id: "Approved", label: "Approved" },
            { id: "Rejected", label: "Rejected" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id ? "bg-[#892C30] text-white shadow-2xs" : "text-slate-600 hover:text-slate-900 font-semibold"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Requests Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-[#261E1A]/80 text-emerald-300/80 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-3.5 px-4">Attendee</th>
              <th className="py-3.5 px-4">Event Details</th>
              <th className="py-3.5 px-4">Alumni Match</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Submitted</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {loading && requests.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-600">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
                  <span>Loading attendance records...</span>
                </td>
              </tr>
            ) : filteredRequests.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  No attendance requests found matching your filter criteria.
                </td>
              </tr>
            ) : (
              filteredRequests.map((req) => {
                const matchedAlum = findMatchedAlumni(req);
                const isBusy = actionBusyId === req.id;

                return (
                  <tr key={req.id} className="hover:bg-emerald-500/5 transition-colors">
                    {/* Attendee Info */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-[13px]">{req.fullName}</div>
                      <div className="text-[11px] text-emerald-300/70 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-emerald-400/60" />
                        <span>{req.email}</span>
                      </div>
                      <div className="text-[10px] text-emerald-400/60 mt-0.5 truncate max-w-[200px]">
                        {req.collegeName}
                      </div>
                    </td>

                    {/* Event Info */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-amber-200">{req.eventName}</div>
                      <div className="text-[11px] text-emerald-300/80 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3 text-emerald-400" />
                        <span>{req.eventDate}</span>
                        <span className="text-emerald-500">•</span>
                        <Clock className="w-3 h-3 text-emerald-400" />
                        <span>{req.eventTime}</span>
                      </div>
                    </td>

                    {/* Profile Match Status (server-verified: name AND email) */}
                    <td className="py-3.5 px-4">
                      {req.matchStatus === "manually_linked" && matchedAlum ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-200">
                          <LinkIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <div className="truncate max-w-[140px]">
                            <span className="font-bold">{matchedAlum.name}</span>
                            <span className="text-[10px] text-emerald-300/80 ml-1">(linked by admin)</span>
                          </div>
                        </div>
                      ) : req.verification?.status === "verified" ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <div className="truncate max-w-[140px]">
                            <span className="font-bold">{req.verification.profileName || matchedAlum?.name}</span>
                            <span className="text-[10px] text-amber-300 ml-1">
                              ({Number(req.verification.profileRating ?? matchedAlum?.starRating ?? 0).toFixed(1)}★)
                            </span>
                            <span className="block text-[10px] text-emerald-300/80">Verified: name + email</span>
                          </div>
                        </div>
                      ) : req.verification?.status === "name_mismatch" ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-200" title={req.verification.message}>
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <div className="max-w-[160px]">
                            <span className="text-[11px] font-semibold block">Name Mismatch</span>
                            <span className="text-[10px] text-amber-300/80 block truncate">Email belongs to {req.verification.profileName}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-200" title={req.verification?.message}>
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="text-[11px] font-semibold">Unmatched Email</span>
                        </div>
                      )}
                    </td>

                    {/* Request Status */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          req.status === "Approved"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : req.status === "Rejected"
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {req.status === "Approved" && <CheckCircle2 className="w-3 h-3" />}
                        {req.status === "Rejected" && <XCircle className="w-3 h-3" />}
                        {req.status === "Pending" && <Clock className="w-3 h-3" />}
                        <span>{req.status}</span>
                      </span>
                    </td>

                    {/* Submission Date */}
                    <td className="py-3.5 px-4 text-[11px] text-emerald-300/70 whitespace-nowrap">
                      {new Date(req.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View Details */}
                        <button
                          type="button"
                          onClick={() => openReviewModal(req)}
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-2xs text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          title="View submission details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Details</span>
                        </button>

                        {/* Direct Approve (if pending) */}
                        {req.status === "Pending" && (
                          <button
                            type="button"
                            disabled={isBusy || !isVerified(req)}
                            onClick={() => handleApprove(req)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            title={isVerified(req) ? "Approve and award +0.5★" : "Approve / Reject unlock once the name and email match an alumni profile"}
                          >
                            {isBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            <span>Approve</span>
                          </button>
                        )}

                        {/* Direct Reject (if pending) */}
                        {req.status === "Pending" && (
                          <button
                            type="button"
                            disabled={isBusy || !isVerified(req)}
                            onClick={() => handleReject(req)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            title={isVerified(req) ? "Reject request" : "Approve / Reject unlock once the name and email match an alumni profile"}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        )}

                        {/* Permanent delete (rejected requests only) */}
                        {req.status === "Rejected" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteRejected(req)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                            title="Permanently delete this rejected request"
                            aria-label={`Delete rejected request from ${req.fullName}`}
                          >
                            {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* View Details & Manual Match Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#0F172A] border border-emerald-500/30 text-white shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-200 bg-[#261E1A]">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold font-serif text-slate-900">
                  Attendance Request Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="p-1 rounded-full text-emerald-400 hover:text-white hover:bg-emerald-500/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs text-emerald-100">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#261E1A]/80 border border-emerald-500/20">
                <div>
                  <span className="text-[11px] font-semibold text-emerald-400/70 block">Submitted By</span>
                  <span className="font-bold text-white text-sm">{selectedRequest.fullName}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-emerald-400/70 block">Email Address</span>
                  <span className="font-bold text-emerald-300">{selectedRequest.email}</span>
                </div>
                <div className="col-span-2 pt-1 border-t border-emerald-500/10">
                  <span className="text-[11px] font-semibold text-emerald-400/70 block">College</span>
                  <span className="font-medium text-white">{selectedRequest.collegeName}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#261E1A]/80 border border-emerald-500/20 space-y-1.5">
                <span className="text-[11px] font-semibold text-amber-300/80 block uppercase tracking-wider">
                  Event Verification
                </span>
                <div className="text-sm font-bold text-white">{selectedRequest.eventName}</div>
                <div className="text-emerald-300/80 flex items-center gap-2">
                  <span>Date: {selectedRequest.eventDate}</span>
                  <span>•</span>
                  <span>Time: {selectedRequest.eventTime}</span>
                </div>
              </div>

              {/* Match Profile Section */}
              <div className="p-3.5 rounded-xl bg-[#261E1A]/80 border border-emerald-500/20 space-y-2">
                <span className="text-[11px] font-semibold text-emerald-400/80 block uppercase tracking-wider">
                  Linked Alumni Directory Profile
                </span>

                {isVerified(selectedRequest) ? (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <div>
                      <div className="font-bold text-white">
                        {findMatchedAlumni(selectedRequest)?.name || selectedRequest.verification?.profileName}
                      </div>
                      <div className="text-[11px] text-emerald-300/70">
                        {findMatchedAlumni(selectedRequest)
                          ? `${findMatchedAlumni(selectedRequest)?.company} • Batch ${findMatchedAlumni(selectedRequest)?.batchYear}`
                          : "Name and email verified against the directory profile"}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-tech font-bold text-amber-300 text-xs">
                        {Number(selectedRequest.verification?.profileRating ?? findMatchedAlumni(selectedRequest)?.starRating ?? 0).toFixed(1)}/10.0 ★
                      </span>
                      <div className="text-[10px] text-emerald-400/80">
                        → +0.5 ★ on approval
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-200">
                    <p className="font-semibold">
                      {selectedRequest.verification?.status === "name_mismatch"
                        ? "⚠️ Name does not match the profile that owns this email."
                        : "⚠️ No profile with this email was found."}
                    </p>
                    {selectedRequest.verification?.message && (
                      <p className="text-[11px] text-amber-300/80 mt-1">{selectedRequest.verification.message}</p>
                    )}
                    <p className="text-[11px] text-amber-300/80 mt-1">
                      Approval needs a verified match. If you have confirmed who this person is, link the profile manually:
                    </p>

                    <div className="mt-2.5">
                      <select
                        value={selectedAlumniOverride}
                        onChange={(e) => setSelectedAlumniOverride(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0F172A] border border-amber-500/40 text-white text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="">-- Select Alumnus Profile to Link --</option>
                        {alumniList.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} ({a.company} • Batch {a.batchYear}) - Current {Number(a.starRating || 7.0).toFixed(1)}★
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Admin Review Notes */}
              <div>
                <label className="block text-[11px] font-bold text-emerald-300/80 uppercase tracking-wider mb-1">
                  Administrator Review Notes
                </label>
                <textarea
                  rows={2}
                  value={adminNotesInput}
                  onChange={(e) => setAdminNotesInput(e.target.value)}
                  placeholder="e.g. Verified registration at Saravanampatti reception desk."
                  className="w-full px-3 py-2 rounded-xl bg-[#261E1A] border border-emerald-500/30 text-white text-xs focus:outline-none focus:border-emerald-500 placeholder:text-[#892C30]"
                />
              </div>

              {/* Status and Log */}
              {selectedRequest.reviewedAt && (
                <div className="text-[11px] text-emerald-400/70 p-2.5 rounded-lg bg-[#261E1A]/50 border border-emerald-500/10">
                  Reviewed by <strong>{selectedRequest.reviewedBy || "Admin"}</strong> on{" "}
                  {new Date(selectedRequest.reviewedAt).toLocaleString("en-IN")}.
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-3 p-4 border-t border-emerald-500/20 bg-[#261E1A]">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-emerald-950/60 text-emerald-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>

              <div className="flex items-center gap-2">
                {selectedRequest.status === "Pending" ? (
                  <>
                    <button
                      type="button"
                      disabled={actionBusyId === selectedRequest.id}
                      onClick={() => handleReject(selectedRequest)}
                      className="px-4 py-2.5 rounded-xl bg-rose-900/60 hover:bg-rose-800/80 text-rose-200 border border-rose-500/40 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Reject Submission
                    </button>
                    <button
                      type="button"
                      disabled={actionBusyId === selectedRequest.id || (!isVerified(selectedRequest) && !selectedAlumniOverride)}
                      onClick={() => handleApprove(selectedRequest, selectedAlumniOverride)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {actionBusyId === selectedRequest.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Award className="w-3.5 h-3.5 text-amber-300" />
                      )}
                      <span>Confirm & Award +0.5★</span>
                    </button>
                  </>
                ) : (
                  <span className="text-xs font-bold text-emerald-400">
                    Status: {selectedRequest.status}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
