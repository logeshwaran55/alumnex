"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Sparkles,
  ShieldCheck,
  GraduationCap,
  MapPin,
  Star,
  ArrowRight,
  UserPlus,
  RotateCcw,
  Upload,
  Link as LinkIcon,
  User,
  CheckCircle2,
} from "lucide-react";
import { FeaturedAlumniHero, AlumniProfile } from "@/types/alumnex";
import { DEFAULT_FEATURED_ALUMNI_HERO } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";
import { validateImageFile } from "@/lib/imageUtils";

interface FeaturedAlumniHeroEditorProps {
  data: FeaturedAlumniHero;
  onChange: (updated: FeaturedAlumniHero) => void;
  alumniList?: AlumniProfile[];
  showToast?: (message: string) => void;
}

export const FeaturedAlumniHeroEditor: React.FC<FeaturedAlumniHeroEditorProps> = ({
  data,
  onChange,
  alumniList = [],
  showToast,
}) => {
  const [isUploading, setIsUploading] = useState(false);

  // Update a single field
  const updateField = <K extends keyof FeaturedAlumniHero>(field: K, value: FeaturedAlumniHero[K]) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  // Quick auto-fill from an existing alumni record
  const handleSelectAlumnusToFill = (alumnusId: string) => {
    if (!alumnusId) return;
    const alum = alumniList.find((a) => a.id === alumnusId);
    if (!alum) return;

    const updated: FeaturedAlumniHero = {
      ...data,
      alumniName: alum.name,
      alumniRole: alum.currentRole || "Alumnus",
      alumniCompany: alum.company || "PPG Alumni Network",
      alumniBatch: alum.batchYear || "2023",
      description:
        alum.bio ||
        (alum.endorsement && alum.endorsement.quote) ||
        `${alum.name} graduated from ${alum.collegeShort || "PPGIT"} in ${alum.batchYear} and currently works as ${alum.currentRole} at ${alum.company}. Open to alumni networking and student mentorship.`,
      degree: alum.degree || "B.E. Computer Science & Engineering",
      location: alum.location || "Coimbatore, Tamil Nadu",
      rating: `${(alum.starRating || 0).toFixed(1)}/10.0 Rating`,
      profileImage: alum.avatarUrl || data.profileImage,
      badgeText: alum.collegeName ? alum.collegeName.toUpperCase() : data.badgeText,
      primaryCtaHref: `/directory/${encodeURIComponent(alum.id)}`,
    };

    onChange(updated);
    showToast?.(`Auto-filled hero fields from ${alum.name}`);
  };

  // Handle image upload from computer
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error || "Invalid image file");
      e.target.value = "";
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        updateField("profileImage", result);
        showToast?.("Profile image updated.");
      }
      setIsUploading(false);
    };
    reader.onerror = () => {
      setIsUploading(false);
      alert("Failed to read image file.");
    };
    reader.readAsDataURL(file);
  };

  // Reset to default
  const handleResetToDefault = () => {
    if (confirm("Reset the Featured Alumni Hero spotlight section to original defaults?")) {
      onChange(DEFAULT_FEATURED_ALUMNI_HERO);
      showToast?.("Reset Featured Alumni Hero to factory defaults.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-orange-50/70 via-white to-rose-50/70 border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#892C30] to-[#F15E2F] flex items-center justify-center text-white shadow-xs shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-serif text-slate-900 flex items-center gap-2">
              Featured Alumni Spotlight Hero (“Get ready for next Stage”)
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold font-tech bg-[#892C30]/10 text-[#892C30]">
                Active on Homepage & Directory
              </span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Customize the prominent featured alumni hero banner: eyebrow badge, headline, story, credentials, portrait photo, verification badge, and action buttons.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-center">
          <button
            type="button"
            onClick={handleResetToDefault}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            title="Reset to official seed values"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Default</span>
          </button>
        </div>
      </div>

      {/* Quick Auto-Fill from Registered Alumni */}
      {alumniList.length > 0 && (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700 font-bold">
            <User className="w-4 h-4 text-[#892C30]" />
            <span>Quick Fill from Alumni Directory:</span>
          </div>
          <select
            defaultValue=""
            onChange={(e) => {
              handleSelectAlumnusToFill(e.target.value);
              e.target.value = "";
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#892C30]/20 focus:border-[#892C30] cursor-pointer max-w-sm truncate"
          >
            <option value="" disabled>
              Select an alumnus to pre-fill all fields...
            </option>
            {alumniList.map((alum) => (
              <option key={alum.id} value={alum.id}>
                {alum.name} — {alum.currentRole} at {alum.company} ({alum.batchYear})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Form Fields Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-slate-800">
        
        {/* 1. Badge & Headline */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#892C30]" />
              Eyebrow Badge & Headline
            </h4>
            <span className="text-[11px] text-slate-500">The top collegiate chip & big title</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Eyebrow Badge Text
              </label>
              <input
                type="text"
                value={data.badgeText}
                onChange={(e) => updateField("badgeText", e.target.value)}
                placeholder="e.g. PPG INSTITUTE OF TECHNOLOGY"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-medium focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Badge Highlight Word <span className="text-slate-400 font-normal">(Renders in solid red capsule)</span>
              </label>
              <input
                type="text"
                value={data.badgeHighlight || ""}
                onChange={(e) => updateField("badgeHighlight", e.target.value)}
                placeholder="e.g. INSTITUTE"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-medium focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Headline Prefix</label>
                <input
                  type="text"
                  value={data.headlinePrefix}
                  onChange={(e) => updateField("headlinePrefix", e.target.value)}
                  placeholder="e.g. Get ready for"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Headline Highlight <span className="text-[#892C30] font-normal">(Gradient text)</span>
                </label>
                <input
                  type="text"
                  value={data.headlineHighlight}
                  onChange={(e) => updateField("headlineHighlight", e.target.value)}
                  placeholder="e.g. next Stage"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-[#892C30] text-xs font-black focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Featured Alumnus Identity */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#F15E2F]" />
              Featured Alumnus Identity
            </h4>
            <span className="text-[11px] text-slate-500">Name, company, role and batch</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Alumnus Name *</label>
              <input
                type="text"
                value={data.alumniName}
                onChange={(e) => updateField("alumniName", e.target.value)}
                placeholder="e.g. Jegankumar Perumal"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Current Role *</label>
              <input
                type="text"
                value={data.alumniRole}
                onChange={(e) => updateField("alumniRole", e.target.value)}
                placeholder="e.g. founder, VP, Senior Engineer"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-medium focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Company / Organization *</label>
              <input
                type="text"
                value={data.alumniCompany}
                onChange={(e) => updateField("alumniCompany", e.target.value)}
                placeholder="e.g. Tech Key Monk, Google, NVIDIA"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Batch Year *</label>
              <input
                type="text"
                value={data.alumniBatch}
                onChange={(e) => updateField("alumniBatch", e.target.value)}
                placeholder="e.g. 2023"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-mono focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>
          </div>
        </div>

        {/* 3. Description & Story */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3 md:col-span-2">
          <div className="border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Alumnus Bio & Story Description
            </h4>
            <span className="text-[11px] text-slate-500">Summary paragraph displayed in the spotlight</span>
          </div>

          <textarea
            rows={3}
            value={data.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="e.g. Jegankumar Perumal graduated from PPGIT (Engineering) in 2023 and currently works as owner at Tech Key Monk..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs leading-relaxed focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
          />
        </div>

        {/* 4. Academic Course, Location & Rating Badges */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#892C30]" />
              Course, Location & Rating Micro-Badges
            </h4>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-slate-500" />
                Course / Department
              </label>
              <input
                type="text"
                value={data.degree}
                onChange={(e) => updateField("degree", e.target.value)}
                placeholder="e.g. B.E. Computer Science & Engineering"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                Location
              </label>
              <input
                type="text"
                value={data.location}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="e.g. Coimbatore, Tamil Nadu"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                Rating Display
              </label>
              <input
                type="text"
                value={data.rating}
                onChange={(e) => updateField("rating", e.target.value)}
                placeholder="e.g. 7.0/10.0 Rating"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>
          </div>
        </div>

        {/* 5. Verification Floating Badge */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#892C30]" />
              Floating Verification Badge
            </h4>
            <span className="text-[11px] text-slate-500">The white floating shield card over the portrait</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Verification Title
              </label>
              <input
                type="text"
                value={data.verificationTitle}
                onChange={(e) => updateField("verificationTitle", e.target.value)}
                placeholder="e.g. 100% VERIFIED"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-black uppercase tracking-wider focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Verification Directorate / Subtitle
              </label>
              <input
                type="text"
                value={data.verificationSubtitle}
                onChange={(e) => updateField("verificationSubtitle", e.target.value)}
                placeholder="e.g. PPG Alumni Directorate"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-[#892C30] text-xs font-semibold focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
              />
            </div>
          </div>
        </div>

        {/* 6. Profile Image & Upload */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 md:col-span-2">
          <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Alumnus Portrait Photograph
              </h4>
              <span className="text-[11px] text-slate-500">
                Displayed in the central concentric gradient orbital frame
              </span>
            </div>
            {data.profileImage && (
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Image Active
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Live circular preview thumbnail */}
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1.5 bg-gradient-to-tr from-[#892C30] via-[#C93B32] to-[#F15E2F] shadow-lg shrink-0">
              <div className="w-full h-full rounded-full overflow-hidden relative bg-slate-100">
                {data.profileImage ? (
                  <Image
                    src={withBasePath(data.profileImage)}
                    alt={data.alumniName || "Featured Alumnus"}
                    fill
                    sizes="128px"
                    unoptimized
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full bg-[#892C30] text-white flex items-center justify-center font-bold text-2xl font-display">
                    {data.alumniName ? data.alumniName.slice(0, 2).toUpperCase() : "AL"}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Image Direct URL
                </label>
                <input
                  type="text"
                  value={data.profileImage}
                  onChange={(e) => updateField("profileImage", e.target.value)}
                  placeholder="https://... or /images/..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-mono focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/20"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Or Upload Image from Computer
                </label>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#892C30]" />
                  <span>{isUploading ? "Uploading..." : "Choose Local Image File"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploading}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* 7. Action Buttons (CTAs) */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 md:col-span-2">
          <div className="border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Call-to-Action Buttons
            </h4>
            <span className="text-[11px] text-slate-500">
              Configure labels and links for the primary and secondary hero buttons
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Primary Button */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="font-bold text-[#892C30] text-xs flex items-center gap-1.5">
                <ArrowRight className="w-3.5 h-3.5" />
                Primary Button (Gradient Pill)
              </span>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Button Label</label>
                <input
                  type="text"
                  value={data.primaryCtaLabel}
                  onChange={(e) => updateField("primaryCtaLabel", e.target.value)}
                  placeholder="e.g. Explore Profile"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-[#892C30]"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Target Link (href)</label>
                <input
                  type="text"
                  value={data.primaryCtaHref}
                  onChange={(e) => updateField("primaryCtaHref", e.target.value)}
                  placeholder="e.g. /directory"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs font-mono focus:outline-none focus:border-[#892C30]"
                />
              </div>
            </div>

            {/* Secondary Button */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="font-bold text-slate-700 text-xs flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5 text-[#892C30]" />
                Secondary Button (White Pill)
              </span>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Button Label</label>
                <input
                  type="text"
                  value={data.secondaryCtaLabel}
                  onChange={(e) => updateField("secondaryCtaLabel", e.target.value)}
                  placeholder="e.g. Add Your Profile"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-[#892C30]"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Target Link (href)</label>
                <input
                  type="text"
                  value={data.secondaryCtaHref}
                  onChange={(e) => updateField("secondaryCtaHref", e.target.value)}
                  placeholder="e.g. /directory/create"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs font-mono focus:outline-none focus:border-[#892C30]"
                />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Live Preview Mini Banner */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-[#892C30]" />
          Spotlight Hero Live Design Preview
        </h4>
        <div className="p-6 rounded-2xl bg-gradient-to-b from-white via-[#FCFCFD] to-[#F8FAFC] border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
          <div className="space-y-3 max-w-md">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FDF4F4] border border-[#F2D5D6]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#892C30] animate-pulse" />
              <span className="text-[10px] font-bold text-[#892C30] uppercase tracking-wider flex items-center gap-1">
                {(() => {
                  const text = data.badgeText || "PPG INSTITUTE OF TECHNOLOGY";
                  const highlight = data.badgeHighlight || "INSTITUTE";
                  if (highlight && text.toUpperCase().includes(highlight.toUpperCase())) {
                    const parts = text.split(new RegExp(`(${highlight})`, "gi"));
                    return parts.map((part, i) =>
                      part.toUpperCase() === highlight.toUpperCase() ? (
                        <span key={i} className="px-1.5 py-0.5 rounded bg-[#892C30] text-white font-black text-[9px] tracking-widest">
                          {part}
                        </span>
                      ) : (
                        <span key={i}>{part}</span>
                      )
                    );
                  }
                  return text;
                })()}
              </span>
            </div>

            {/* Title */}
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
              {data.headlinePrefix || "Get ready for"}{" "}
              <span className="bg-gradient-to-r from-[#892C30] via-[#C93B32] to-[#F15E2F] bg-clip-text text-transparent">
                {data.headlineHighlight || "next Stage"}
              </span>
            </h3>

            {/* Alumnus Identity */}
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <span className="text-[#892C30] font-extrabold">{data.alumniName}</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600 font-medium">
                {data.alumniRole} at <strong>{data.alumniCompany}</strong>
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-500 font-mono">{data.alumniBatch}</span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
              {data.description}
            </p>

            <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-600">
              <span className="font-semibold text-slate-700">{data.degree}</span>
              <span>•</span>
              <span>{data.location}</span>
              <span className="font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                {data.rating}
              </span>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <span className="px-4 py-2 rounded-full text-white font-bold text-xs bg-gradient-to-r from-[#892C30] to-[#F15E2F] flex items-center gap-1.5 shadow-xs">
                <span>{data.primaryCtaLabel || "Explore Profile"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="px-4 py-2 rounded-full font-bold text-xs bg-white border border-slate-300 text-slate-700 flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5 text-[#892C30]" />
                <span>{data.secondaryCtaLabel || "Add Your Profile"}</span>
              </span>
            </div>
          </div>

          {/* Right Portrait Preview */}
          <div className="relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center shrink-0">
            <div className="absolute inset-0 rounded-full border border-dashed border-[#F15E2F]/40" />
            <div className="absolute inset-2 rounded-full border border-rose-300/60" />
            
            {/* Floating verification preview */}
            <div className="absolute -top-1 left-0 z-10 bg-white/95 border border-white shadow-md rounded-xl p-1.5 flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#892C30] to-[#F15E2F] flex items-center justify-center text-white">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <div className="pr-1 text-left">
                <div className="text-[8.5px] font-black uppercase text-slate-900 font-sans leading-none">
                  {data.verificationTitle || "100% VERIFIED"}
                </div>
                <div className="text-[7.5px] font-semibold text-[#892C30] leading-none mt-0.5">
                  {data.verificationSubtitle || "PPG Alumni Directorate"}
                </div>
              </div>
            </div>

            <div className="relative w-36 h-36 rounded-full p-1.5 bg-gradient-to-tr from-[#892C30] via-[#C93B32] to-[#F15E2F] shadow-xl">
              <div className="w-full h-full rounded-full overflow-hidden relative bg-slate-100">
                {data.profileImage ? (
                  <Image
                    src={withBasePath(data.profileImage)}
                    alt={data.alumniName || "Featured"}
                    fill
                    sizes="144px"
                    unoptimized
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full bg-[#892C30] text-white flex items-center justify-center font-bold text-xl">
                    AL
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

