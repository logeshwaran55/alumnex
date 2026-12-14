"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Award,
  Calendar,
  Clock,
  Building2,
  Mail,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { COLLEGES_DATA } from "@/data/mockData";
import { fireCelebrationConfetti } from "@/lib/confetti";
import { getStoredEvents, EventItem } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";

interface EventAttendanceSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEventTitle?: string;
  defaultEventDate?: string;
  defaultEventTime?: string;
}

export const EventAttendanceSubmissionModal: React.FC<EventAttendanceSubmissionModalProps> = ({
  isOpen,
  onClose,
  defaultEventTitle = "",
  defaultEventDate = "",
  defaultEventTime = "",
}) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [collegeName, setCollegeName] = useState("PPG Institute of Technology");
  const [eventName, setEventName] = useState(defaultEventTitle);
  const [eventDate, setEventDate] = useState(defaultEventDate);
  const [eventTime, setEventTime] = useState(defaultEventTime || "5:00 PM IST");

  const [availableEvents, setAvailableEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successRequestId, setSuccessRequestId] = useState<string | null>(null);

  // Load scheduled campus events for quick selection
  useEffect(() => {
    try {
      const stored = getStoredEvents();
      if (Array.isArray(stored) && stored.length > 0) {
        setAvailableEvents(stored);
      }
    } catch {}
  }, []);

  // Update defaults when opened with props
  useEffect(() => {
    if (defaultEventTitle) setEventName(defaultEventTitle);
    if (defaultEventDate) setEventDate(defaultEventDate);
    if (defaultEventTime) setEventTime(defaultEventTime);
  }, [defaultEventTitle, defaultEventDate, defaultEventTime]);

  const handleSelectEvent = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!val) return;
    const match = availableEvents.find((ev) => ev.title === val);
    if (match) {
      setEventName(match.title);
      setEventDate(match.date || "");
      setEventTime(match.time || "5:00 PM IST");
    } else {
      setEventName(val);
    }
  };

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setCollegeName("PPG Institute of Technology");
    setEventName("");
    setEventDate("");
    setEventTime("5:00 PM IST");
    setError(null);
    setIsSuccess(false);
    setSuccessRequestId(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setError("Please enter a valid, active email address.");
      return;
    }

    if (!collegeName.trim()) {
      setError("Please specify your college name.");
      return;
    }

    if (!eventName.trim() || eventName.trim().length < 3) {
      setError("Please specify the event name (at least 3 characters).");
      return;
    }

    if (!eventDate.trim()) {
      setError("Please specify the event date.");
      return;
    }

    if (!eventTime.trim()) {
      setError("Please specify the event time.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(withBasePath("/api/events/attendance"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          collegeName: collegeName.trim(),
          eventName: eventName.trim(),
          eventDate: eventDate.trim(),
          eventTime: eventTime.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit attendance request. Please try again.");
      }

      setIsSuccess(true);
      setSuccessRequestId(data.requestId || null);
      fireCelebrationConfetti();
    } catch (err: any) {
      setError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="w-full max-w-xl max-h-[94dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="relative p-6 sm:p-7 bg-gradient-to-r from-[#0F172A] via-[#892C30] to-[#6E1E22] text-white">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-xs font-bold font-tech mb-3">
              <Award className="w-3.5 h-3.5 text-amber-300" />
              <span>Event Attendance Rewards System</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-white">
              Record Event Attendance
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-amber-100/85 leading-relaxed max-w-md">
              Submit your verified campus event attendance. Approved attendance grants exactly{" "}
              <strong className="text-amber-300">+0.5 ★</strong> to your Alumni Directory rating.
            </p>
          </div>

          {/* Form / Success Body */}
          <div className="p-6 sm:p-8 overflow-y-auto flex-1 bg-slate-50/50">
            {isSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-6 text-center space-y-5"
              >
                <div className="w-16 h-16 rounded-full bg-[#FDF4F4] border border-emerald-300 text-[#892C30] flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-[#0F172A]">
                    Submission Received!
                  </h3>
                  <p className="text-sm font-semibold text-[#892C30] mt-1">
                    Pending Administrative Review
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200/90 text-left space-y-2 text-xs text-slate-700 shadow-2xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="font-semibold text-slate-500">Attendee:</span>
                    <span className="font-bold text-slate-900">{fullName}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="font-semibold text-slate-500">Email:</span>
                    <span className="font-bold text-slate-900">{email}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="font-semibold text-slate-500">Event:</span>
                    <span className="font-bold text-slate-900">{eventName}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="font-semibold text-slate-500">Date & Time:</span>
                    <span className="font-bold text-slate-900">
                      {eventDate} • {eventTime}
                    </span>
                  </div>
                  {successRequestId && (
                    <div className="flex justify-between py-1 text-[11px] text-slate-500">
                      <span>Request ID:</span>
                      <span className="font-mono text-slate-600">{successRequestId}</span>
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5 text-left">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Your submission is now queued in the <strong>Admin Dashboard</strong>. Once an authorized admin reviews and verifies your attendance, your Alumni Directory profile will automatically update with{" "}
                    <strong>+0.5 ★</strong>.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-3 rounded-xl bg-[#0F172A] hover:bg-[#6E1E22] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
                >
                  Done
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* 1. Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jegankumar Perumal"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-slate-400"
                  />
                </div>

                {/* 2. Email Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    Verified Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. jegankumar@ppg.edu.in"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-slate-400"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Used to reliably link attendance rewards to your Alumni Directory profile.
                  </p>
                </div>

                {/* 3. College Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    College Name *
                  </label>
                  <select
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  >
                    <optgroup label="Institutes">
                      <option value="PPG Institute of Technology">PPG Institute of Technology (PPGIT)</option>
                      <option value="PPG Institute of Allied Health Science">PPG Institute of Allied Health Science (PPG Allied Health)</option>
                      <option value="PPG Institute of Optometry">PPG Institute of Optometry (PPG Optometry)</option>
                    </optgroup>
                    <optgroup label="Colleges">
                      <option value="PPG College of Physiotherapy">PPG College of Physiotherapy (PPG Physiotherapy)</option>
                      <option value="PPG College of Nursing">PPG College of Nursing (PPG Nursing)</option>
                      <option value="PPG College of Education">PPG College of Education (PPG Education)</option>
                      <option value="PPG College of Pharmacy">PPG College of Pharmacy (PPG Pharmacy)</option>
                      <option value="PPG College of Arts and Science">PPG College of Arts and Science (PPG Arts & Science)</option>
                      <option value="PPG College of Occupational Therapy">PPG College of Occupational Therapy (PPG Occupational Therapy)</option>
                    </optgroup>
                  </select>
                </div>

                {/* Quick select from scheduled campus events if available */}
                {availableEvents.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80">
                    <label className="block text-[11px] font-bold text-amber-900 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#892C30]" />
                      Quick Select Campus Event
                    </label>
                    <div className="relative">
                      <select
                        onChange={handleSelectEvent}
                        defaultValue=""
                        className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-amber-200 text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="" disabled>
                          -- Choose from scheduled campus events or type below --
                        </option>
                        {availableEvents.map((ev) => (
                          <option key={ev.id} value={ev.title}>
                            {ev.title} ({ev.date})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* 4. Event Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    Event Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="e.g. Annual Saravanampatti Campus Homecoming 2026"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-slate-400"
                  />
                </div>

                {/* 5 & 6. Event Date and Event Time (Grid) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      Event Date *
                    </label>
                    <input
                      type="text"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      placeholder="e.g. March 15, 2026"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      Event Time *
                    </label>
                    <input
                      type="text"
                      required
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      placeholder="e.g. 5:00 PM IST"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Rating Reward Preview Note */}
                <div className="pt-2">
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-amber-50 border border-[#F2D5D6]/80 text-xs text-slate-700">
                    <Award className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>
                      <strong>Half-Star Rating Reward:</strong> Approved attendance awards{" "}
                      <span className="font-bold text-[#892C30]">+0.5 ★</span> to your directory profile.
                    </span>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#6E1E22] to-[#892C30] hover:opacity-95 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Attendance...</span>
                      </>
                    ) : (
                      <>
                        <Award className="w-4 h-4 text-amber-300" />
                        <span>Submit for Verification</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
