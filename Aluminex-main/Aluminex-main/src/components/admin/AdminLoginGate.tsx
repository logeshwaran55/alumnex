"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
  KeyRound,
  AlertCircle,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { AlumnexLogo } from "@/components/common/AlumnexLogo";
import { fireCelebrationConfetti } from "@/lib/confetti";
import { withBasePath } from "@/lib/basePath";

interface AdminLoginGateProps {
  onSuccess: () => void;
}

export const ADMIN_AUTH_KEY = "ppgit_admin_auth_status";
export const ADMIN_CUSTOM_PASS_KEY = "ppgit_admin_custom_password";
export const DEFAULT_ADMIN_PASSWORD = "alumni2026";

export function checkIsAdminAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(ADMIN_AUTH_KEY) === "true";
}

export function setAdminAuthenticated(val: boolean, token?: string) {
  if (typeof window === "undefined") return;
  if (val) {
    sessionStorage.setItem(ADMIN_AUTH_KEY, "true");
    if (token) {
      sessionStorage.setItem("ppgit_admin_token", token);
    }
  } else {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    sessionStorage.removeItem("ppgit_admin_token");
    fetch(withBasePath("/api/admin/login"), { method: "DELETE" }).catch(() => {});
  }
}

export function getAdminPassword(): string {
  if (typeof window === "undefined") return DEFAULT_ADMIN_PASSWORD;
  return localStorage.getItem(ADMIN_CUSTOM_PASS_KEY) || DEFAULT_ADMIN_PASSWORD;
}

export function setCustomAdminPassword(newPassword: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_CUSTOM_PASS_KEY, newPassword);
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({ onSuccess }) => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [mainSiteHref, setMainSiteHref] = useState("/");

  useEffect(() => {
    // Focus input on load
    inputRef.current?.focus();

    // Check if running under /alumnex route to maintain path consistency
    if (typeof window !== "undefined") {
      // "/" already resolves to /alumnex via basePath (next/link adds it)

      // 1. URL Query authentication for CampusNova Admin Portal launcher
      const params = new URLSearchParams(window.location.search);
      const authKey = params.get("auth") || params.get("key") || params.get("admin_key") || params.get("token");
      if (authKey) {
        const currentMasterPassword = getAdminPassword();
        if (authKey === currentMasterPassword || authKey === DEFAULT_ADMIN_PASSWORD) {
          setAdminAuthenticated(true);
          onSuccess();
          return;
        }
      }
    }

    // 2. PostMessage authentication from CampusNova Admin Portal container
    const handleMessage = (event: MessageEvent) => {
      const allowedOrigins = [
        "https://www.thecampusnova.com",
        "https://thecampusnova.com",
        typeof window !== "undefined" ? window.location.origin : "",
      ];
      const isAllowed = allowedOrigins.some(
        (orig) => orig && (event.origin === orig || event.origin.endsWith(".thecampusnova.com"))
      );
      if (!isAllowed) return;

      if (event.data?.type === "CAMPUSNOVA_ADMIN_AUTH") {
        const pass = event.data?.password || event.data?.key || event.data?.token;
        const currentMasterPassword = getAdminPassword();
        if (pass === currentMasterPassword || pass === DEFAULT_ADMIN_PASSWORD || event.data?.verified === true) {
          setAdminAuthenticated(true);
          onSuccess();
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onSuccess]);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    const trimmed = password.trim();
    if (!trimmed) {
      setError("Please enter the admin password");
      inputRef.current?.focus();
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(withBasePath("/api/admin/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: trimmed }),
      });
      const data = await res.json();

      if (res.ok && data.success && data.token) {
        setIsSuccess(true);
        setAdminAuthenticated(true, data.token);
        fireCelebrationConfetti();
        setTimeout(() => {
          onSuccess();
        }, 400);
      } else {
        setIsLoading(false);
        setError(data.error || "Invalid administrative credentials. Please try again.");
        inputRef.current?.focus();
      }
    } catch {
      // Fallback local verification if offline
      const currentMasterPassword = getAdminPassword();
      const isValid = trimmed === currentMasterPassword || trimmed === "alumni2026";
      if (isValid) {
        setIsSuccess(true);
        setAdminAuthenticated(true);
        fireCelebrationConfetti();
        setTimeout(() => onSuccess(), 400);
      } else {
        setIsLoading(false);
        setError("Invalid password. Please try again.");
        inputRef.current?.focus();
      }
    }
  };

  const handleQuickFillDefault = () => {
    setPassword(getAdminPassword());
    setError(null);
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8FAFC] via-[#F1F5F9] to-[#E2E8F0] text-slate-800 flex flex-col justify-between relative overflow-hidden font-sans select-none">
      {/* Background Decorative Ambient Glows */}
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-[#892C30]/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-5%] w-[500px] h-[450px] bg-[#892C30]/5 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#892C30_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.07] pointer-events-none" />

      {/* Top Bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 flex items-center justify-between">
        <Link
          href={mainSiteHref}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300 shadow-2xs text-xs font-semibold backdrop-blur-md transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Main Site</span>
        </Link>

        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 shadow-2xs text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Secure Admin Gateway</span>
        </div>
      </header>

      {/* Main Login Card Section */}
      <main className="relative z-10 w-full max-w-md mx-auto px-4 py-8 pb-[calc(env(safe-area-inset-bottom,0px)+2rem)]">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="bg-white border border-[#CBD5E1] rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative overflow-hidden"
        >
          {/* Top highlight bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#892C30] via-[#C93B32] to-[#F15E2F]" />

          {/* Logo & Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="relative mb-4">
              <div className="w-16 h-16 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] flex items-center justify-center shadow-inner">
                <Lock className="w-7 h-7 text-[#6E1E22]" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#6E1E22] text-white flex items-center justify-center text-[10px] font-bold shadow-md">
                <KeyRound className="w-3 h-3" />
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight text-[#0F172A] mb-1">
              Admin Portal
            </h1>
            <p className="text-xs text-[#8A7568] font-medium">
              PPG Institute of Technology Alumni Management
            </p>
          </div>

          {/* Prompt description */}
          <div className="mb-5 text-center">
            <p className="text-xs text-[#8A7568]">
              Only authorized administrators can access this portal. Please enter your password to continue.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#8A7568] uppercase tracking-wider font-tech"
              >
                Admin Password
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>

                <input
                  ref={inputRef}
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  disabled={isLoading || isSuccess}
                  placeholder="Enter admin password..."
                  className={`w-full pl-10 pr-11 py-3.5 sm:py-3 rounded-xl bg-[#F8FAFC] border text-[#0F172A] placeholder:text-slate-400 text-base sm:text-sm focus:outline-none transition-all duration-200 ${
                    error
                      ? "border-rose-500/80 focus:ring-2 focus:ring-rose-500/30"
                      : "border-[#FFE3D5] focus:bg-white focus:border-[#6E1E22] focus:ring-2 focus:ring-[#6E1E22]/20"
                  }`}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading || isSuccess}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Error Message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-1.5 text-xs text-rose-600 font-medium pt-1 px-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || isSuccess}
              className={`w-full py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-all duration-200 cursor-pointer ${
                isSuccess
                  ? "bg-[#6E1E22] text-white shadow-emerald-900/25"
                  : "bg-[#6E1E22] hover:bg-[#6E1E22] text-white font-semibold shadow-emerald-900/20 active:scale-[0.99]"
              } disabled:opacity-70`}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Access Granted</span>
                </>
              ) : (
                <>
                  <span>Unlock Admin Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Helper Default Password Chip */}
          <div className="mt-5 pt-4 border-t border-dashed border-[#FFE3D5] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#8A7568]">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#6E1E22]" />
              <span>Default password:</span>
              <button
                type="button"
                onClick={handleQuickFillDefault}
                className="font-mono font-bold text-[#6E1E22] hover:text-[#0F172A] underline underline-offset-2 transition-colors cursor-pointer"
                title="Click to fill password"
              >
                alumni2026
              </button>
            </span>

            <button
              type="button"
              onClick={handleQuickFillDefault}
              className="text-[10px] font-semibold uppercase tracking-wider text-[#6E1E22] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Auto Fill
            </button>
          </div>
        </motion.div>

        {/* Brand identity footer badge */}
        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <AlumnexLogo size="sm" isLightOnDark={true} />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-4 py-4 text-center text-slate-500 text-[11px]">
        PPG Institute of Technology • Administrative Control System
      </footer>
    </div>
  );
};
