import React, { useState } from "react";
import { supabase, isMockClient } from "../supabase";
import { useToast } from "./Toast";
import { KeyRound, Mail, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { SangamamBanner, ChennaiSkyline } from "./SangamamBrand";

interface AuthScreenProps {
  onAuthSuccess: () => void;
}

type AuthMode = "signin" | "signup";

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast("Please enter an email address.", "error");
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        if (password.length < 6) {
          showToast("Password must be at least 6 characters.", "error");
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
          showToast(error.message, "error");
        } else {
          showToast("Sign up successful! Welcome to Chennai Sangamam.", "success");
          onAuthSuccess();
        }
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          showToast(error.message, "error");
        } else {
          showToast("Successfully signed in!", "success");
          onAuthSuccess();
        }
      }
    } catch (err: any) {
      showToast(err.message || "An unexpected auth error occurred.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sangam flex flex-col items-center justify-between px-4 pt-6 overflow-x-hidden">
      {/* Chennai Sangamam / DevCarnival Poster Header */}
      <div className="w-full max-w-2xl">
        <SangamamBanner />
      </div>

      {/* Auth Card Container */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="max-w-md w-full space-y-5 sangam-card p-6 sm:p-8 rounded-3xl relative z-20 my-4"
      >
        {/* Mock Mode Alert Banner */}
        {isMockClient && (
          <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3 text-xs text-[#4C1D95] flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5 animate-pulse" />
            <div>
              <span className="font-bold">Sandbox Mode:</span> Database is running in local memory. Enter any email &amp; password to test immediately!
            </div>
          </div>
        )}

        {/* Mode Toggles */}
        <div className="flex border-b border-purple-100 pb-1">
          <button
            onClick={() => setMode("signin")}
            className={`flex-1 text-center py-2.5 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              mode === "signin"
                ? "border-[#E11D48] text-[#1F0D42]"
                : "border-transparent text-[#5B4B7A] hover:text-[#1F0D42]"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode("signup")}
            className={`flex-1 text-center py-2.5 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              mode === "signup"
                ? "border-[#E11D48] text-[#1F0D42]"
                : "border-transparent text-[#5B4B7A] hover:text-[#1F0D42]"
            }`}
          >
            Register
          </button>
        </div>

        {/* Auth Form */}
        <form className="space-y-4" onSubmit={handleAuth}>
          <div>
            <label className="block text-[10px] font-display font-bold uppercase tracking-wider text-[#5B4B7A] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#7C3AED]">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dev@chennaisangamam.in"
                className="w-full pl-10 pr-4 py-2.5 bg-purple-50/50 border border-purple-200 text-[#1F0D42] placeholder-purple-300 rounded-xl focus:outline-none focus:border-[#E11D48] focus:ring-2 focus:ring-[#E11D48]/15 transition-all text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-display font-bold uppercase tracking-wider text-[#5B4B7A] mb-1.5">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#7C3AED]">
                <KeyRound className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-purple-50/50 border border-purple-200 text-[#1F0D42] placeholder-purple-300 rounded-xl focus:outline-none focus:border-[#E11D48] focus:ring-2 focus:ring-[#E11D48]/15 transition-all text-sm font-medium"
              />
            </div>
            {mode === "signin" && (
              <p className="text-right text-[11px] text-[#E11D48] hover:underline cursor-pointer mt-2 font-semibold">
                Forgot your password?
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-sangam-gradient hover:brightness-105 text-white font-display font-bold uppercase tracking-wide rounded-xl text-xs shadow-lg shadow-rose-500/20 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer mt-4"
          >
            {loading ? (
              <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                {mode === "signin" ? "Enter Sangamam" : "Join Confluence"}
                <ArrowRight className="w-4 h-4 text-amber-200" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-[11px] text-[#5B4B7A] pt-1 font-medium leading-relaxed">
          Learn, build, and connect across Chennai&apos;s tech communities at DevCarnival Pre-Conference.
        </div>
      </motion.div>

      {/* Chennai Skyline Footer */}
      <ChennaiSkyline />
    </div>
  );
}
