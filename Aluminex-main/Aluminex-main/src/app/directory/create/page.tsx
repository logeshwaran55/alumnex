"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { COLLEGES_DATA } from "@/data/mockData";
import { saveCustomAlumni } from "@/lib/alumniStorage";
import { submitAlumniProfileToSupabase } from "@/services/supabaseSync";
import { isUserLoggedIn, OPEN_LOGIN_EVENT } from "@/lib/userContent";
import { fireCelebrationConfetti } from "@/lib/confetti";
import { AlumniCard } from "@/components/showcase/AlumniCard";
import { AlumniProfile } from "@/types/alumnex";
import { validateImageFile } from "@/lib/imageUtils";
import {
  Upload,
  Camera,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  MessageSquareQuote,
  Eye,
  ArrowLeft,
  X,
  UserPlus,
  Crop,
  Trash2
} from "lucide-react";
import { ImageCropModal } from "@/components/modals/ImageCropModal";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";

const DOMAINS: AlumniProfile["domain"][] = [
  "DeepTech / AI",
  "Enterprise SaaS",
  "Core Engineering & Automotive",
  "FinTech",
  "Semiconductors",
  "Aerospace",
];

export default function CreateAlumniPage() {
  const router = useRouter();

  // Form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [profilePhoto, setProfilePhoto] = useState<string>("");
  const [rawImageToCrop, setRawImageToCrop] = useState<string>("");
  const [isCropOpen, setIsCropOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Adding a profile needs an account: open the Log In / Create Account dialog right away
  React.useEffect(() => {
    if (!isUserLoggedIn()) window.dispatchEvent(new Event(OPEN_LOGIN_EVENT));
  }, []);
  const [collegeId, setCollegeId] = useState("ppgit");
  const [collegeRollNumber, setCollegeRollNumber] = useState("");
  const [degree, setDegree] = useState("B.E. Computer Science & Engineering");
  const [batchYear, setBatchYear] = useState("2023");
  const [currentRole, setCurrentRole] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("Coimbatore, Tamil Nadu");
  const [domainChoice, setDomainChoice] = useState<string>("DeepTech / AI");
  const [customDomain, setCustomDomain] = useState("");
  const domain = (
    domainChoice === "Other" ? customDomain.trim() || "Other" : domainChoice
  ) as AlumniProfile["domain"];
  const [postStory, setPostStory] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [canMentor, setCanMentor] = useState(true);
  const [canRefer, setCanRefer] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // File upload handler - launches interactive cropper
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error || "Please select a valid image file.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setRawImageToCrop(result);
      setIsCropOpen(true);
    };
    reader.onerror = () => {
      alert("Failed to read image file.");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    setProfilePhoto(croppedDataUrl);
    setIsCropOpen(false);
  };

  const validColleges = COLLEGES_DATA.filter((c) => c.id !== "all");
  const selectedCollegeObj = validColleges.find((c) => c.id === collegeId) || validColleges[0];

  // Real-time Mock Profile for live preview card
  const previewProfile: AlumniProfile = useMemo(() => {
    const initials = (fullName || "Alumni Name")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "AL";

    return {
      id: "custom-preview",
      rank: 1,
      name: fullName.trim() || "Your Full Name",
      avatarUrl: profilePhoto || "",
      fallbackInitials: initials,
      collegeId,
      collegeName: selectedCollegeObj.name,
      collegeShort: selectedCollegeObj.shortName,
      collegeRollNumber: collegeRollNumber.trim(),
      degree: degree || "B.E. Engineering",
      batchYear: batchYear || "2023",
      currentRole: currentRole.trim() || "Software Architect / Engineer",
      company: company.trim() || "Tech Corp / Enterprise",
      location: location.trim() || "Coimbatore, India",
      domain: domain || "DeepTech / AI",
      overallScore: 95,
      starRating: 0.0,
      originalRating: 0.0,
      participatedEvents: [],
      scorecard: {
        leadershipInnovation: 28,
        mentorshipContribution: 25,
        industryImpact: 24,
        almaMaterSupport: 18,
      },
      endorsement: {
        quote:
          postStory.trim() ||
          "Excited to reconnect with the PPG alumni network and give back to our campus community!",
        endorsedBy: "PPG Alumni Directorate",
        designation: "Verified Community Post",
        date: "Today",
      },
      bio:
        postStory.trim() ||
        `${fullName || "Alumni"} is a proud alumnus of ${selectedCollegeObj.shortName} (${batchYear}).`,
      careerMilestones: [
        {
          year: batchYear || "2023",
          title: `Graduated with ${degree}`,
          company: selectedCollegeObj.shortName,
        },
        {
          year: "Present",
          title: currentRole || "Professional Role",
          company: company || "Enterprise",
        },
      ],
      mentorshipAvailable: canMentor,
      mentorshipAreas: ["Career Guidance", "Tech Roadmaps", "Placement Prep"],
      featured: false,
      linkedinUrl,
    };
  }, [
    fullName,
    profilePhoto,
    collegeId,
    collegeRollNumber,
    selectedCollegeObj,
    degree,
    batchYear,
    currentRole,
    company,
    location,
    domain,
    postStory,
    canMentor,
    linkedinUrl,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !company.trim() || !currentRole.trim()) {
      alert("Please fill in your Full Name, Current Role, and Company.");
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setSubmitError("Please enter a valid Email Address.");
      return;
    }

    if (!isUserLoggedIn()) {
      window.dispatchEvent(new Event(OPEN_LOGIN_EVENT));
      setSubmitError("Please log in or create an account to add your alumni profile.");
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    // Store the profile (with its email) in Supabase first; duplicates / invalid input are reported here.
    const profileId = `custom-alumni-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const collegeInfo = validColleges.find((c) => c.id === collegeId) || validColleges[0];
    const remote = await submitAlumniProfileToSupabase({
      ...previewProfile,
      id: profileId,
      name: fullName.trim(),
      email: normalizedEmail,
      avatarUrl: profilePhoto,
      collegeName: collegeInfo.name,
      collegeShort: collegeInfo.shortName,
      bio: postStory.trim(),
    });
    // Any rejection (not logged in, invalid input, email already used, database not ready) is shown to the user.
    if (!remote.ok) {
      setSubmitError(remote.error || "Could not submit your profile right now. Please try again.");
      setIsSubmitting(false);
      return;
    }

    fireCelebrationConfetti();

    saveCustomAlumni({
      id: profileId,
      email: normalizedEmail,
      name: fullName,
      avatarUrl: profilePhoto,
      collegeId,
      collegeRollNumber,
      degree,
      batchYear,
      currentRole,
      company,
      location,
      domain,
      postStory,
      linkedinUrl,
      canMentor,
      canRefer,
    });

    setIsSubmitting(false);
    setIsSubmitted(true);

    setTimeout(() => {
      router.push("/directory");
    }, 2400);
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenJoinModal={() => {}}
      />

      {/* Top Banner */}
      <section className="pt-10 pb-8 bg-gradient-to-b from-[#F7F9FC] via-[#F7F9FC] to-[#F7F9FC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-3">
            <Link
              href="/directory"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#202938] hover:text-[#202938] bg-white px-3 py-1.5 rounded-full border border-[#CBD5E1] shadow-2xs transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Alumni Directory
            </Link>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#CBD5E1] text-xs font-bold text-[#202938] shadow-2xs mb-2">
                <UserPlus className="w-3.5 h-3.5 text-[#14213D]" />
                <span>Alumni Registration & Community Feed</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#202938] tracking-tight">
                Create Your Profile & Post to Directory
              </h1>
              <p className="mt-2 text-sm text-slate-600 max-w-2xl font-sans">
                Add your details, upload your photo, and share a career update or post. Once verified and approved by the admin, your profile will be published live on the official PPG Alumni Directory!
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-800">Admin Verification</p>
                <p className="text-slate-500">Profiles approved by Directorate</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Form & Live Card Preview Layout */}
      <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 w-full">
        {isSubmitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl mx-auto bg-white rounded-3xl p-8 sm:p-12 text-center border border-[#CBD5E1] shadow-xl space-y-4"
          >
            <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto ring-8 ring-amber-50 border border-amber-300">
              <CheckCircle2 className="w-10 h-10 text-amber-600" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#202938] font-display">
              Profile Submitted for Admin Approval! ⏳
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Thank you, <strong className="text-slate-800">{fullName}</strong>! Your alumni profile has been received and is pending verification. Once approved by the PPGIT Administrator, your profile will immediately go live on the public Alumni Directory.
            </p>
            <div className="pt-4 flex items-center justify-center gap-3">
              <Link
                href="/directory"
                className="px-6 py-3 rounded-xl bg-[#202938] text-white text-xs font-bold hover:bg-[#3157A4] shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>Go to Alumni Directory</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            
            {/* Left: Input Form (7 columns) */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* 1. Photo Upload & Manual Crop Section */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 font-tech">
                      1. Profile Photo / Headshot *
                    </label>
                    {profilePhoto && (
                      <span className="text-[11px] font-bold text-[#14213D] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-[#CBD5E1] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Custom Cropped
                      </span>
                    )}
                  </div>
                  
                  <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 hover:border-emerald-500 transition-colors">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {/* Thumbnail preview */}
                      <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-white border-2 border-slate-200 shadow-xs shrink-0 flex items-center justify-center group">
                        {profilePhoto ? (
                          <>
                            <Image
                              src={profilePhoto}
                              alt="Avatar preview"
                              fill
                              sizes="80px"
                              unoptimized
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setProfilePhoto("");
                                setRawImageToCrop("");
                              }}
                              className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              title="Remove photo"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </>
                        ) : (
                          <Camera className="w-7 h-7 text-slate-400" />
                        )}
                      </div>

                      {/* Upload & Manual Crop Controls */}
                      <div className="flex-1 text-center sm:text-left space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 hover:border-emerald-500 cursor-pointer shadow-xs transition-all">
                            <Upload className="w-4 h-4 text-emerald-600" />
                            <span>{profilePhoto ? "Change Photo" : "Upload & Crop Photo"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageFileChange}
                              className="hidden"
                            />
                          </label>

                          {profilePhoto && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setRawImageToCrop(profilePhoto);
                                  setIsCropOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950/20 cursor-pointer transition-all"
                              >
                                <Crop className="w-4 h-4 text-white" />
                                <span>Manual Crop & Adjust</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setProfilePhoto("");
                                  setRawImageToCrop("");
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer shadow-xs transition-all"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            </>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-500">
                          {profilePhoto
                            ? "✓ Custom photo cropped & ready. Click 'Manual Crop & Adjust' anytime to re-center, zoom, or rotate."
                            : "Upload your personal photo to crop. If not provided, your verified initials badge will be used."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Personal & Academic Details */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 font-tech">
                    2. Academic Affiliation
                  </label>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Vishnu Kumar / Saranya Natarajan"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#14213D]"
                        required
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        placeholder="e.g. name@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setSubmitError(null);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#14213D]"
                        required
                      />
                      <p className="mt-1 text-[11px] text-slate-500">
                        Used to link your event attendance rewards to this profile. It is shown on your public profile.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Institution / College *
                      </label>
                      <select
                        value={collegeId}
                        onChange={(e) => setCollegeId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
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

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Degree / Department *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. B.E. CSE / B.Sc IT / MBA"
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Graduation Batch Year *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 2022"
                        value={batchYear}
                        onChange={(e) => setBatchYear(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        College Roll Number
                      </label>
                      <input
                        type="text"
                        value={collegeRollNumber}
                        onChange={(e) => setCollegeRollNumber(e.target.value)}
                        maxLength={64}
                        autoComplete="off"
                        placeholder="e.g. 19CS042"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                      <p className="mt-1 text-[11px] text-slate-500">
                        Optional; not displayed on your public profile.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Professional Domain *
                      </label>
                      <select
                        value={domainChoice}
                        onChange={(e) => setDomainChoice(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                      >
                        {DOMAINS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                        <option value="Other">Other</option>
                      </select>
                      {domainChoice === "Other" && (
                        <div className="mt-3">
                          <label className="block text-xs font-bold text-slate-800 mb-1">
                            Custom Professional Domain *
                          </label>
                          <input
                            type="text"
                            value={customDomain}
                            onChange={(e) => setCustomDomain(e.target.value)}
                            placeholder="e.g. Healthcare, Education"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                            required
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Professional Experience */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 font-tech">
                    3. Current Career & Company
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Current Role / Designation *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Senior Software Engineer"
                        value={currentRole}
                        onChange={(e) => setCurrentRole(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Company / Organization *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Google, Zoho, NVIDIA"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Current Location (City, Country)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Coimbatore / Bengaluru / Singapore"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        LinkedIn Profile URL (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://linkedin.com/in/username"
                        value={linkedinUrl}
                        onChange={(e) => setLinkedinUrl(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Directory Post / Message / Career Story */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-tech">
                    4. Alumni Post / Story / Message to Network *
                  </label>
                  <p className="text-[11px] text-slate-500 mb-2">
                    Share a post, career milestone, advice for juniors, or message to the PPG alumni directory.
                  </p>
                  <textarea
                    rows={4}
                    placeholder="e.g. Hello PPGians! Thrilled to reconnect. Currently building cloud microservices at Zoho. Open to reviewing resumes and mentoring juniors from the Saravanampatti campus."
                    value={postStory}
                    onChange={(e) => setPostStory(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-2xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#14213D] leading-relaxed"
                  />
                </div>

                {/* 5. Mentorship Preferences */}
                <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#202938] block font-tech">
                    5. Giving Back & Mentorship
                  </span>
                  
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canMentor}
                      onChange={(e) => setCanMentor(e.target.checked)}
                      className="rounded text-[#202938] focus:ring-emerald-500 h-4 w-4"
                    />
                    <span className="text-xs text-slate-700 font-medium">
                      I am open to mentoring current PPG students & junior alumni
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canRefer}
                      onChange={(e) => setCanRefer(e.target.checked)}
                      className="rounded text-[#202938] focus:ring-emerald-500 h-4 w-4"
                    />
                    <span className="text-xs text-slate-700 font-medium">
                      I can offer internal employee referrals at my company
                    </span>
                  </label>
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  {submitError && (
                    <div role="alert" className="mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                      {submitError}
                    </div>
                  )}
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3.5 rounded-2xl bg-[#202938] hover:bg-[#3157A4] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Submit Profile for Admin Verification</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                  <p className="text-[11px] text-center text-slate-400 mt-2">
                    Your profile will be reviewed by the administrator before being published to the website.
                  </p>
                </div>
              </form>
            </div>

            {/* Right: Real-time Live Card Preview (5 columns) */}
            <div className="lg:col-span-5 sticky top-24 space-y-4">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 font-tech uppercase tracking-wider">
                  <Eye className="w-4 h-4 text-[#14213D]" />
                  <span>Real-time Card Preview</span>
                </div>
                <span className="text-[10px] font-semibold text-[#14213D] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
                  Live Sync
                </span>
              </div>

              {/* The Live AlumniCard */}
              <div className="pointer-events-none transform transition-all duration-200">
                <AlumniCard
                  alumni={previewProfile}
                  onSelect={() => {}}
                />
              </div>

              {/* User Post Callout Preview */}
              {postStory && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-white border border-[#CBD5E1] shadow-xs"
                >
                  <div className="flex items-center gap-2 mb-2 text-xs font-bold text-[#202938]">
                    <MessageSquareQuote className="w-4 h-4 text-[#14213D]" />
                    <span>Post Preview in Directory</span>
                  </div>
                  <p className="text-xs text-slate-700 italic leading-relaxed bg-[#F7F9FC] p-3 rounded-xl border border-emerald-100">
                    &ldquo;{postStory}&rdquo;
                  </p>
                </motion.div>
              )}

              <div className="p-4 rounded-2xl bg-slate-100/80 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                <p className="font-bold text-slate-800">💡 How it works:</p>
                <p className="text-[11px] leading-relaxed">
                  When you submit, your profile is routed to the administrative verification queue with a &quot;Pending Approval&quot; status. Once verified and approved by the PPG Alumni Administrator, your profile will be published live on the alumni directory and website.
                </p>
              </div>
            </div>

          </div>
        )}
      </section>

      <Footer />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectAlumni={() => router.push("/directory")}
        onSelectCollege={() => router.push("/directory")}
      />

      {/* Image Crop Modal */}
      <ImageCropModal
        isOpen={isCropOpen}
        imageSrc={rawImageToCrop}
        onCropComplete={handleCropComplete}
        onCancel={() => setIsCropOpen(false)}
      />
    </main>
  );
}
