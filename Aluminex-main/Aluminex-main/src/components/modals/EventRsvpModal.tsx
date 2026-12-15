"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Ticket,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  QrCode,
  ShieldCheck,
  Send,
  Download,
  Printer,
  Sparkles
} from "lucide-react";
import { EventItem } from "@/lib/adminDataStore";
import { AlumnexLogo } from "@/components/common/AlumnexLogo";
import { fireCelebrationConfetti } from "@/lib/confetti";

interface EventRsvpModalProps {
  event: EventItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EventRsvpModal: React.FC<EventRsvpModalProps> = ({
  event,
  isOpen,
  onClose,
}) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [batch, setBatch] = useState("2020");
  const [degree, setDegree] = useState("B.E. Computer Science & Engineering");
  const [isGenerated, setIsGenerated] = useState(false);
  const [passSerial, setPassSerial] = useState("");

  if (!isOpen || !event) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    // Generate random serial
    const serial = `PPG-PASS-${Math.floor(100000 + Math.random() * 900000)}`;
    setPassSerial(serial);
    setIsGenerated(true);
    fireCelebrationConfetti();
  };

  const handleReset = () => {
    setIsGenerated(false);
    onClose();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        {/* Backdrop Blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleReset}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
        />

        <div className="min-h-full flex items-center justify-center p-4 sm:p-6 text-center">
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden text-left"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-gradient-to-r from-[#14213D] via-[#C93B32] to-[#16A6A0] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-amber-200" />
                <h3 className="font-display font-extrabold text-base sm:text-lg">
                  {isGenerated ? "Your Digital Admission Pass" : "RSVP & Claim Event Ticket"}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6">
              {!isGenerated ? (
                /* Step 1: RSVP Registration Form */
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#14213D] dark:text-rose-400 block">
                      {event.type}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 line-clamp-1">
                      {event.title}
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-[#14213D]" /> {event.date}
                      </span>
                      <span className="flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-amber-600" /> {event.time}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Vishnu Kumar / Saranya Natarajan"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14213D]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14213D]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Graduation Batch *
                      </label>
                      <select
                        value={batch}
                        onChange={(e) => setBatch(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14213D] cursor-pointer"
                      >
                        {Array.from({ length: 18 }, (_, i) => 2008 + i).map((yr) => (
                          <option key={yr} value={String(yr)}>
                            Batch of {yr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Department / Degree
                    </label>
                    <input
                      type="text"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      placeholder="e.g. B.E. CSE / B.Tech AI&DS"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14213D]"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#14213D] via-[#C93B32] to-[#16A6A0] hover:from-[#3157A4] hover:to-[#E04D1F] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      <span>Confirm & Generate Admission Pass</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* Step 2: Instant Perforated Ticket Pass */
                <div className="space-y-4">
                  {/* Digital Ticket Card */}
                  <div className="rounded-2xl border-2 border-dashed border-[#14213D]/50 bg-gradient-to-b from-[#F7F9FC] to-white p-5 text-slate-900 relative shadow-sm">
                    <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-3 mb-3">
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase text-[#14213D] block">
                          PPG ALUMNI ADMISSION PASS
                        </span>
                        <h4 className="text-base font-extrabold font-display leading-tight">
                          {name}
                        </h4>
                        <span className="text-[11px] text-slate-600 block">
                          Batch of {batch} • {degree}
                        </span>
                      </div>
                      <div className="p-2 bg-white rounded-xl shadow-xs border border-slate-200">
                        <QrCode className="w-10 h-10 text-slate-900" />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-700 mb-3">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#14213D]" />
                        <strong>{event.date}</strong> at {event.time}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-600" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>

                    {/* Barcode Strip */}
                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <span>PASS: {passSerial}</span>
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> 100% Verified
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-white font-bold text-xs hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print / Save Pass</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="flex-1 py-2.5 rounded-xl bg-[#14213D] hover:bg-[#3157A4] text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Done</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};

