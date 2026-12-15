"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  X,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  Camera,
  Upload,
  Clock,
  Crop,
  Trash2,
} from "lucide-react";
import { COLLEGES_DATA } from "@/data/mockData";
import { saveCustomAlumni } from "@/lib/alumniStorage";
import { saveAlumniToSupabase } from "@/services/supabaseSync";
import { fireCelebrationConfetti } from "@/lib/confetti";
import { ImageCropModal } from "@/components/modals/ImageCropModal";
import { withBasePath } from "@/lib/basePath";
import { validateImageFile } from "@/lib/imageUtils";

interface JoinAlumnexModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JoinAlumnexModal: React.FC<JoinAlumnexModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [rawImageToCrop, setRawImageToCrop] = useState("");
  const [isCropOpen, setIsCropOpen] = useState(false);
  const [collegeId, setCollegeId] = useState("ppgit");
  const [degree, setDegree] = useState("B.E. Computer Science & Engineering");
  const [batchYear, setBatchYear] = useState("2018");
  const [currentRole, setCurrentRole] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("Saravanampatti, Coimbatore");
  const [postStory, setPostStory] = useState("");
  const [canMentor, setCanMentor] = useState(true);
  const [canRefer, setCanRefer] = useState(true);
  const [isDone, setIsDone] = useState(false);

  const validColleges = COLLEGES_DATA.filter((c) => c.id !== "all");

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error || "Invalid image file");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRawImageToCrop(reader.result as string);
      setIsCropOpen(true);
    };
    reader.onerror = () => {
      alert("Failed to read image file");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    setPhotoPreview(croppedDataUrl);
    setIsCropOpen(false);
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    fireCelebrationConfetti();

    // Persist new profile to Alumni Directory & Supabase database
    const newProfile = saveCustomAlumni({
      name: fullName,
      avatarUrl: photoPreview,
      collegeId,
      degree,
      batchYear,
      currentRole,
      company,
      location,
      domain: "DeepTech / AI",
      postStory,
      canMentor,
      canRefer,
    });
    saveAlumniToSupabase(newProfile).catch((err) => console.warn("Supabase alumni save error:", err));

    setIsDone(true);
    setTimeout(() => {
      onClose();
      setIsDone(false);
      setStep(1);
    }, 2200);
  };

  return (
    <>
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

          {/* Responsive Viewport Wrapper: Bottom sheet on mobile, centered on desktop */}
          <div className="min-h-full flex items-end sm:items-center justify-center p-0 sm:p-6 text-center">
            {/* Modal Card */}
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl my-0 sm:my-auto mx-auto max-h-[88dvh] sm:max-h-[90vh] flex flex-col bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 text-left"
            >
            {/* Header */}
            <div className="px-4 sm:px-6 pt-3 sm:pt-4 pb-4 sm:pb-5 bg-gradient-to-r from-[#202938] via-[#202938] to-[#202938] text-white flex flex-col shrink-0">
              {/* Mobile Drag Indicator Pill (PRD Section 5.7) */}
              <div className="w-12 h-1.5 bg-white/40 rounded-full mx-auto mb-3 sm:hidden" />
              <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/20 text-[#FBBF24] shrink-0">
                  <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold font-sans text-white leading-tight">
                    Join the Alumnex Network
                  </h2>
                  <p className="text-[11px] sm:text-xs text-emerald-100 font-sans">
                    Official Portal for PPG Group of Institutions
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>
            </div>

            {isDone ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 text-center space-y-3"
              >
                <div className="w-16 h-16 rounded-full bg-[#F7F9FC] text-[#3157A4] flex items-center justify-center mx-auto ring-8 ring-emerald-50 border border-[#CBD5E1]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold font-sans text-slate-900">
                  Registration Submitted, {fullName || "Alumni"}! ⏳
                </h3>
                <p className="text-xs text-[#475569] max-w-sm mx-auto leading-relaxed font-sans">
                  Your profile has been submitted for administrative verification. Once approved by the PPG Alumni Directorate, your profile will be published on the Alumni Directory.
                </p>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-sans bg-amber-50 text-amber-900 border border-amber-300 shadow-xs">
                    <Clock className="w-4 h-4 text-amber-600" /> Pending Admin Verification
                  </span>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={step === 2 ? handleFinish : (e) => { e.preventDefault(); setStep(2); }} className="p-4 sm:p-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] sm:pb-6 space-y-4 overflow-y-auto flex-1">
                
                {/* Step indicator */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-slate-100 text-xs font-sans">
                  <span className="font-bold text-[#3157A4]">
                    Step {step} of 2: {step === 1 ? "Alma Mater Verification" : "Professional & Mentorship Profile"}
                  </span>
                  <span className="text-slate-400 text-[11px] sm:text-xs">Takes ~60 seconds</span>
                </div>

                <AnimatePresence mode="wait">
                  {step === 1 ? (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <div>
                        <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                          Your Full Name *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Aravind Swaminathan"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#14213D]"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                          Select Your Institution *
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

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                            Degree & Department *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. B.E. Mechanical / CSE"
                            value={degree}
                            onChange={(e) => setDegree(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                            Graduation Batch Year *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 2016"
                            value={batchYear}
                            onChange={(e) => setBatchYear(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                            required
                          />
                        </div>
                      </div>

                      <div className="pt-3">
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.96 }}
                          className="w-full py-3 rounded-xl text-xs font-bold font-sans text-white bg-[#14213D] hover:bg-[#14213D] shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Proceed to Professional Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </motion.button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                            Current Role / Title *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Senior Software Architect"
                            value={currentRole}
                            onChange={(e) => setCurrentRole(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                            Current Company *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. NVIDIA, Zoho, Qualcomm"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                          Current Location
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Bengaluru / San Jose, CA / Coimbatore"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      {/* Photo Upload with Interactive Cropping */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold font-sans text-slate-800">
                            Profile Photo (Optional)
                          </label>
                          {photoPreview && (
                            <span className="text-[10px] font-bold text-[#14213D] bg-emerald-50 px-2 py-0.5 rounded-md border border-[#CBD5E1] flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Custom Cropped
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="relative w-12 h-12 rounded-full bg-white border-2 border-emerald-500/40 overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                            {photoPreview && photoPreview.trim() !== "" ? (
                              <Image src={withBasePath(photoPreview)} alt="Avatar" fill sizes="48px" unoptimized className="object-cover" />
                            ) : (
                              <Camera className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                          <div className="flex-1 flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-2xs">
                              <Upload className="w-3 h-3 text-emerald-600" />
                              <span>{photoPreview ? "Change Photo" : "Upload & Crop Photo"}</span>
                              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                            </label>

                            {photoPreview && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRawImageToCrop(photoPreview);
                                    setIsCropOpen(true);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                                >
                                  <Crop className="w-3.5 h-3.5 text-white" />
                                  <span>Manual Crop & Adjust</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPhotoPreview("")}
                                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Remove photo"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">
                          No auto-assigned photo. If empty, your initials badge will appear.
                        </p>
                      </div>

                      {/* Post / Story */}
                      <div>
                        <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                          Alumni Post / Story / Message
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Share a quick greeting, career update, or advice for juniors..."
                          value={postStory}
                          onChange={(e) => setPostStory(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      {/* Checkboxes */}
                      <div className="space-y-2 pt-1 border-t border-slate-100">
                        <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={canMentor}
                            onChange={(e) => setCanMentor(e.target.checked)}
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          <span>Available to mentor juniors &amp; pre-final year students</span>
                        </label>
                        <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={canRefer}
                            onChange={(e) => setCanRefer(e.target.checked)}
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          <span>Open to providing job referrals at my company</span>
                        </label>
                      </div>

                      {/* Buttons */}
                      <div className="pt-2 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                          Back
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          className="px-6 py-2.5 rounded-xl bg-[#202938] text-white text-xs font-bold flex items-center gap-2 shadow-md hover:bg-[#3157A4] transition-all cursor-pointer"
                        >
                          <span>Complete &amp; Submit Profile</span>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </form>
            )}

          </motion.div>
        </div>
      </div>
      )}
    </AnimatePresence>

    {/* Image Crop Modal */}
    <ImageCropModal
      isOpen={isCropOpen}
      imageSrc={rawImageToCrop}
      onCropComplete={handleCropComplete}
      onCancel={() => setIsCropOpen(false)}
    />
  </>
  );
};
