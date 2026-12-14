"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Lock,
  User,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { fireCelebrationConfetti } from "@/lib/confetti";
import { setUserToken } from "@/lib/userContent";
import { withBasePath } from "@/lib/basePath";

export interface ActiveUser {
  id?: string;
  username: string;
  name: string;
  email: string;
  role: string;
  batch: string;
  collegeShort: string;
}

interface UserLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: ActiveUser) => void;
}

export const UserLoginModal: React.FC<UserLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [batch, setBatch] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [successPopup, setSuccessPopup] = useState<{
    type: "account_created" | "logged_in";
    name: string;
    username?: string;
  } | null>(null);
  const redirectTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const handleClose = () => {
    if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    setSuccessPopup(null);
    setError(null);
    onClose();
  };

  const handleGoToSignInNow = () => {
    if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    setSuccessPopup(null);
    setMode("signin");
    setPassword("");
    setConfirmPassword("");
    setError(null);
  };

  const handleQuickFill = () => {
    setUsername("karthik.s");
    setPassword("ppgit2026");
    setError(null);
  };

  const resetFields = () => {
    setUsername("");
    setPassword("");
    setFullName("");
    setEmail("");
    setBatch("");
    setConfirmPassword("");
    setError(null);
  };

  const switchMode = (next: "signin" | "signup") => {
    if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    setSuccessPopup(null);
    resetFields();
    setMode(next);
  };

  const persistSession = (userObj: ActiveUser, token?: string) => {
    try {
      localStorage.setItem("alumnex_active_user", JSON.stringify(userObj));
      if (token) setUserToken(token); // signed session used by the server to verify uploads / edits / deletes
      window.dispatchEvent(new Event("alumnex_auth_changed"));
    } catch (err) {
      console.error("Failed to persist user session:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUser = username.trim();
    const trimmedPass = password.trim();

    if (mode === "signup") {
      if (fullName.trim().length < 2) return setError("Please enter your full name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Please enter a valid email address.");
      if (!/^[a-zA-Z0-9._-]{3,30}$/.test(trimmedUser)) return setError("Username must be 3-30 characters (letters, numbers, . _ -).");
      if (batch.trim() && !/^\d{4}$/.test(batch.trim())) return setError("Batch year must be 4 digits (e.g. 2022).");
      if (password.length < 6) return setError("Password must be at least 6 characters long.");
      if (password !== confirmPassword) return setError("Passwords do not match.");
    } else {
      if (!trimmedUser) return setError("Please enter your username or registered email.");
      if (!trimmedPass) return setError("Please enter your password.");
    }

    setIsLoading(true);
    try {
      const res = await fetch(withBasePath("/api/users"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "signup"
            ? { action: "register", name: fullName, email, username: trimmedUser, batch, password }
            : { action: "login", identifier: trimmedUser, password: trimmedPass }
        ),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setError(data?.error || "Something went wrong. Please try again.");
        return;
      }

      const userObj: ActiveUser = data.user;

      if (mode === "signup") {
        // Account created: show "Account created successfully" popup and redirect to sign in view
        fireCelebrationConfetti();
        setSuccessPopup({
          type: "account_created",
          name: userObj.name || fullName,
          username: trimmedUser,
        });
        redirectTimerRef.current = setTimeout(() => {
          setSuccessPopup(null);
          setMode("signin");
          setPassword("");
          setConfirmPassword("");
          setError(null);
        }, 2200);
      } else {
        // User sign in: show "Log in successfully" popup, save session, and close modal
        persistSession(userObj, data.token);
        fireCelebrationConfetti();
        setSuccessPopup({
          type: "logged_in",
          name: userObj.name,
        });
        redirectTimerRef.current = setTimeout(() => {
          setSuccessPopup(null);
          resetFields();
          onSuccess(userObj);
          onClose();
        }, 1800);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 25 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="relative w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-y-auto max-h-[92dvh] text-slate-800"
        >
          {/* Header Banner */}
          <div className="relative bg-gradient-to-r from-[#0F172A] to-[#0F172A] pt-3 sm:pt-6 px-6 pb-6 text-white overflow-hidden">
            {/* Mobile Drag Indicator Pill (PRD Section 5.7) */}
            <div className="w-12 h-1.5 bg-white/40 rounded-full mx-auto mb-3 sm:hidden" />

            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-emerald-400/15 blur-2xl pointer-events-none" />
            
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-300 uppercase tracking-wider font-tech">
                Campus Portal
              </span>
              <span className="flex items-center gap-1 text-[11px] text-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-[#892C30]" />
                PPGIT Verified
              </span>
            </div>

            <h3 className="text-xl font-bold font-display text-white tracking-tight">
              {mode === "signup" ? "Create Your Account" : "Alumni Member Sign In"}
            </h3>
            <p className="text-xs text-emerald-100/80 mt-1">
              {mode === "signup"
                ? "Join the PPGIT alumni network in a few seconds."
                : "Access your personalized directory, tributes, and network."}
            </p>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] sm:pb-6 space-y-4">
            {/* Quick Demo Credentials Chip */}
            {mode === "signin" && (
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-emerald-50/80 border border-[#F2D5D6]/80 text-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#6E1E22] shrink-0" />
                <span className="text-slate-700 text-[11px]">
                  Demo: <strong>karthik.s</strong> / <strong>ppgit2026</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={handleQuickFill}
                className="px-2.5 py-1 rounded-xl bg-white hover:bg-[#FDF4F4] text-[#0F172A] text-[10px] font-bold border border-emerald-300 shadow-2xs transition-colors cursor-pointer"
              >
                Auto Fill
              </button>
            </div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            {mode === "signup" && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#6E1E22]" />
                    <span>Full Name</span>
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Karthikeyan S"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#892C30] focus:ring-2 focus:ring-emerald-500/20 text-base sm:text-xs text-slate-900 bg-slate-50/60 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#892C30] focus:ring-2 focus:ring-emerald-500/20 text-base sm:text-xs text-slate-900 bg-slate-50/60 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Batch Year (optional)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={batch}
                      onChange={(e) => setBatch(e.target.value.replace(/\D/g, ""))}
                      placeholder="e.g. 2022"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#892C30] focus:ring-2 focus:ring-emerald-500/20 text-base sm:text-xs text-slate-900 bg-slate-50/60 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Username Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#6E1E22]" />
                <span>{mode === "signup" ? "Choose a Username" : "Username or Email"}</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={mode === "signup" ? "e.g. karthik.s" : "e.g. karthik.s or your email"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#892C30] focus:ring-2 focus:ring-emerald-500/20 text-base sm:text-xs text-slate-900 bg-slate-50/60 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#6E1E22]" />
                <span>Password</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 focus:border-[#892C30] focus:ring-2 focus:ring-emerald-500/20 text-base sm:text-xs text-slate-900 bg-slate-50/60 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#6E1E22]" />
                  <span>Confirm Password</span>
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#892C30] focus:ring-2 focus:ring-emerald-500/20 text-base sm:text-xs text-slate-900 bg-slate-50/60 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium"
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="w-1/3 py-3 sm:py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="w-2/3 py-3 sm:py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#6E1E22] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>{mode === "signup" ? "Creating account..." : "Signing in..."}</span>
                  </>
                ) : (
                  <>
                    <span>{mode === "signup" ? "Create Account" : "Sign In to Account"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            {/* Switch between Sign In and Create Account */}
            <p className="text-center text-xs text-slate-600">
              {mode === "signup" ? "Already have an account?" : "New to Alumnex?"}{" "}
              <button
                type="button"
                onClick={() => switchMode(mode === "signup" ? "signin" : "signup")}
                className="font-bold text-[#0F172A] hover:text-[#892C30] underline underline-offset-2 cursor-pointer"
              >
                {mode === "signup" ? "Sign In" : "Create Account"}
              </button>
            </p>
          </form>

          {/* Footer note */}
          <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>PPG Institute of Technology</span>
            <span className="font-tech text-[#892C30] font-semibold">Security 256-bit</span>
          </div>

          {/* Dynamic Success Popups: Account Created / Log In Successfully */}
          <AnimatePresence>
            {successPopup && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 sm:p-8"
                role="status"
                aria-live="polite"
              >
                {successPopup.type === "account_created" ? (
                  <>
                    <motion.div
                      initial={{ scale: 0.5, rotate: -8 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 320, damping: 20 }}
                      className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-emerald-500 shadow-xl shadow-emerald-600/25 flex items-center justify-center mb-3.5 text-white"
                    >
                      <CheckCircle2 className="w-9 h-9" />
                    </motion.div>

                    <span className="px-2.5 py-0.5 rounded-full bg-[#FDF4F4] text-[#0F172A] text-[10px] font-bold uppercase tracking-wider font-tech mb-2 border border-emerald-300/60">
                      Record Saved
                    </span>

                    <h4 className="text-xl font-bold font-display text-[#0F172A] tracking-tight">
                      Account created successfully!
                    </h4>
                    <p className="text-xs text-slate-600 mt-1.5 max-w-xs leading-relaxed">
                      Welcome, <strong className="text-[#0F172A]">{successPopup.name}</strong>. Your alumni record is saved in the portal.
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-[11px] text-[#892C30] bg-emerald-50/90 border border-[#F2D5D6] px-3.5 py-1.5 rounded-xl font-medium">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      <span>Redirecting to Sign In page...</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoToSignInNow}
                      className="mt-4 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#6E1E22] text-white text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Sign In Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <motion.div
                      initial={{ scale: 0.5, rotate: 8 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 320, damping: 20 }}
                      className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#0F172A] to-[#892C30] shadow-xl shadow-emerald-700/25 flex items-center justify-center mb-3.5 text-white"
                    >
                      <ShieldCheck className="w-9 h-9" />
                    </motion.div>

                    <span className="px-2.5 py-0.5 rounded-full bg-[#FDF4F4] text-[#0F172A] text-[10px] font-bold uppercase tracking-wider font-tech mb-2 border border-emerald-300/60">
                      Authentication Verified
                    </span>

                    <h4 className="text-xl font-bold font-display text-[#0F172A] tracking-tight">
                      Log in successfully!
                    </h4>
                    <p className="text-xs text-slate-600 mt-1.5 max-w-xs leading-relaxed">
                      Welcome back, <strong className="text-[#0F172A]">{successPopup.name}</strong>. Accessing your alumni network...
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-[11px] text-[#892C30] font-medium">
                      <div className="w-3.5 h-3.5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                      <span>Launching dashboard...</span>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
