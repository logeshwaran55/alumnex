"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Heart,
  PenTool,
  AlertCircle,
  CheckCircle2,
  Clock,
  Upload,
  Trash2
} from "lucide-react";
import { COLLEGES_DATA } from "@/data/mockData";
import { StaffTributePost } from "@/types/alumnex";
import { createContent, isUserLoggedIn, OPEN_LOGIN_EVENT } from "@/lib/userContent";
import { fireCelebrationConfetti } from "@/lib/confetti";
import { withBasePath } from "@/lib/basePath";

interface SubmitTributeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTributeAdded: (newTribute: StaffTributePost) => void;
}

export const SubmitTributeModal: React.FC<SubmitTributeModalProps> = ({
  isOpen,
  onClose,
  onTributeAdded,
}) => {
  const [professorName, setProfessorName] = useState("");
  const [professorTitle, setProfessorTitle] = useState("Senior Professor & Mentor");
  const [department, setDepartment] = useState("Department of Computer Science");
  const [collegeId, setCollegeId] = useState("ppgit");
  const [authorName, setAuthorName] = useState("");
  const [authorBatch, setAuthorBatch] = useState("");
  const [authorCompany, setAuthorCompany] = useState("");
  const [tributeStory, setTributeStory] = useState("");
  const [throwbackPhotoUrl, setThrowbackPhotoUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Uploading a tribute needs an account: ask for login instead of opening the form
  useEffect(() => {
    if (isOpen && !isUserLoggedIn()) {
      window.dispatchEvent(new Event(OPEN_LOGIN_EVENT));
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please select an image file (JPG, PNG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Photo size should be less than 5MB.");
      return;
    }

    setErrorMsg("");
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;

        if (width > height && width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        } else if (height > MAX_HEIGHT) {
          width = Math.round((width * MAX_HEIGHT) / height);
          height = MAX_HEIGHT;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          setThrowbackPhotoUrl(canvas.toDataURL("image/jpeg", 0.85));
        } else {
          setThrowbackPhotoUrl(event.target?.result as string);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const validColleges = COLLEGES_DATA.filter((c) => c.id !== "all");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!professorName.trim() || !authorName.trim() || !tributeStory.trim()) {
      setErrorMsg("Please fill in the professor's name, your name, and your tribute story.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    const chosenCollege = validColleges.find((c) => c.id === collegeId) || validColleges[0];
    const initials = authorName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const res = await createContent("tribute", {
      professorName: professorName.trim(),
      professorTitle: professorTitle.trim() || "Senior Professor & Mentor",
      department: department.trim() || "Department of Computer Science",
      authorName: authorName.trim(),
      authorBatch: authorBatch.trim() || "Alumni",
      authorDegree: "Engineering",
      authorCompany: authorCompany.trim() || "Tech Executive",
      tributeStory: tributeStory.trim(),
      throwbackPhotoUrl: throwbackPhotoUrl.trim(),
      tags: [chosenCollege.shortName.replace(/\s+/g, ""), "MentorTribute", "PPGLegacy"],
    });

    setIsSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || "Failed to submit tribute. Please try again.");
      return;
    }

    fireCelebrationConfetti();
    onTributeAdded({
      id: res.data?.id || `trib-u-${Date.now()}`,
      professorName: professorName.trim(),
      professorTitle: professorTitle.trim(),
      department: department.trim(),
      collegeId: chosenCollege.id,
      collegeName: chosenCollege.name,
      authorName: authorName.trim(),
      authorBatch: authorBatch.trim(),
      authorDegree: "Engineering",
      authorCompany: authorCompany.trim(),
      authorInitials: initials || "AL",
      tributeStory: tributeStory.trim(),
      celebrationCount: 0,
      date: "Just now",
      tags: [],
      approvalStatus: "pending", // hidden from the public feed until an admin approves it
    });
    setIsSuccess(true);
  };

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Centering Viewport Wrapper */}
          <div className="min-h-full flex items-center justify-center p-3 sm:p-6 text-center">
            {/* Modal Container */}
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl my-auto mx-auto max-h-[90vh] flex flex-col bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 text-left"
            >
              {/* Modal Header */}
              <div className="px-6 py-5 bg-gradient-to-r from-[#202938] via-[#202938] to-[#202938] text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/20 text-[#FBBF24]">
                    <Heart className="w-5 h-5 fill-[#FBBF24]" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold font-sans text-white">
                      Write a Staff Tribute Story
                    </h2>
                    <p className="text-xs text-emerald-100 font-sans">
                      Honor the educators & mentors who shaped your journey at PPG
                    </p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleClose}
                  className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {isSuccess ? (
                <div className="p-8 text-center space-y-4 my-auto">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-[#CBD5E1] text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  </div>
                  <div className="space-y-2 max-w-md mx-auto">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      <Clock className="w-3.5 h-3.5 text-amber-600" /> Pending Admin Review
                    </span>
                    <h3 className="text-xl font-extrabold text-[#202938]">
                      Tribute Submitted Successfully!
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Thank you, <strong className="text-slate-800">{authorName}</strong>! Your tribute for <strong className="text-slate-800">Prof. {professorName}</strong> has been forwarded to the PPGIT Admin Review Board.
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      To ensure platform authenticity, your tribute will go live on the public tribute wall once approved by the Admin.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                    >
                      Understood, Close
                    </button>
                  </div>
                </div>
              ) : (
                /* Modal Form */
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Professor Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                    Professor / Mentor Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. V. Bindhu"
                    value={professorName}
                    onChange={(e) => setProfessorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#14213D]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                    College / Institution *
                  </label>
                  <select
                    value={collegeId}
                    onChange={(e) => setCollegeId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold font-sans text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                  >
                    <optgroup label="Institutes">
                      {validColleges.filter((c) => c.category === "Institute").map((col) => (
                        <option key={col.id} value={col.id}>
                          {col.name} ({col.shortName})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Colleges">
                      {validColleges.filter((c) => c.category !== "Institute").map((col) => (
                        <option key={col.id} value={col.id}>
                          {col.name} ({col.shortName})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mechanical, ECE, Computer Science"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                    Designation / Role
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Professor Emeritus, HOD, Principal"
                    value={professorTitle}
                    onChange={(e) => setProfessorTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              {/* Tribute Story / Classroom Memory */}
              <div>
                <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                  Your Memory / Tribute Story *
                </label>
                <textarea
                  rows={4}
                  placeholder="Share a classroom lesson, an anecdote from the lab, an inspiring advice, or how this professor shaped your professional standards..."
                  value={tributeStory}
                  onChange={(e) => setTributeStory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 leading-relaxed"
                  required
                />
              </div>

              {/* Author Details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-bold font-tech uppercase text-[#3157A4] tracking-wider block">
                  Alumni Author Information
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Rajesh Kannan"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Your Batch / Degree
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. B.E. EEE '14"
                      value={authorBatch}
                      onChange={(e) => setAuthorBatch(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Current Role & Company
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Lead Architect at Zoho"
                      value={authorCompany}
                      onChange={(e) => setAuthorCompany(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </div>
              </div>

              {/* Throwback Photo Option */}
              <div>
                <label className="block text-xs font-bold font-sans text-slate-800 mb-1.5">
                  Throwback Photo (Optional)
                </label>
                
                {throwbackPhotoUrl ? (
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50/50 border border-[#CBD5E1]">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-emerald-300/60 shrink-0 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={withBasePath(throwbackPhotoUrl)}
                        alt="Throwback preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">
                        Photo Attached
                      </p>
                      <p className="text-[11px] text-[#14213D] font-medium flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Ready to submit with tribute
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setThrowbackPhotoUrl("");
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                      title="Remove photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      id="tribute-photo-file-upload"
                    />
                    <label
                      htmlFor="tribute-photo-file-upload"
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50 text-[#202938] text-xs font-bold cursor-pointer transition-all group"
                    >
                      <Upload className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
                      <span>Upload Photo from Device (JPG, PNG, WebP)</span>
                    </label>

                    <div className="flex items-center gap-2 my-1">
                      <div className="h-px bg-slate-200 flex-1" />
                      <span className="text-[10px] uppercase font-bold text-slate-400">or paste image url</span>
                      <div className="h-px bg-slate-200 flex-1" />
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/... or image link"
                        value={throwbackPhotoUrl}
                        onChange={(e) => setThrowbackPhotoUrl(e.target.value)}
                        className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Action */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold font-sans text-white bg-emerald-600 hover:bg-emerald-500 shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <PenTool className="w-3.5 h-3.5 text-white" />
                  <span>{isSubmitting ? "Submitting for Review..." : "Submit Tribute for Review"}</span>
                </motion.button>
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
