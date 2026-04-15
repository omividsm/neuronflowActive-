"use client";

import { Shield, Mail, Database, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "../../utils/supabase/client";

type IconProps = {
  size?: number;
};

const GitHubIcon = ({ size = 24 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.741 0 .267.18.579.688.481C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
  </svg>
);

const SlackIcon = ({ size = 18 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M5.5 14.5a2.5 2.5 0 1 1-2.5 2.5V14.5h2.5Zm1.25 0a2.5 2.5 0 1 1 5 0v6.25a2.5 2.5 0 1 1-5 0V14.5Z" fill="#E01E5A" />
    <path d="M9.5 5.5a2.5 2.5 0 1 1 2.5-2.5v2.5h-2.5Zm0 1.25a2.5 2.5 0 1 1 0 5H3.25a2.5 2.5 0 1 1 0-5H9.5Z" fill="#36C5F0" />
    <path d="M18.5 9.5a2.5 2.5 0 1 1 2.5-2.5h-2.5v2.5Zm-1.25 0a2.5 2.5 0 1 1-5 0V3.25a2.5 2.5 0 1 1 5 0V9.5Z" fill="#2EB67D" />
    <path d="M14.5 18.5a2.5 2.5 0 1 1-2.5 2.5v-2.5h2.5Zm0-1.25a2.5 2.5 0 1 1 0-5h6.25a2.5 2.5 0 1 1 0 5H14.5Z" fill="#ECB22E" />
  </svg>
);

const LightningIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M13 2L4.5 13.5H11L10 22L20.5 10H14L13 2Z" fill="white" />
  </svg>
);

export default function SignUp() {
  const [loading, setLoading] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<"github" | "slack_oidc" | "email" | null>(null);
  const [toggleEmail, setToggleEmail] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const supabase = createClient();

  const handleGithubSignUp = async () => {
    try {
      setLoadingProvider("github");
      setLoading(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err) {
      console.error("GitHub sign up error:", err);
      setLoading(false);
      setLoadingProvider(null);
    }
  };

  const handleSlackSignUp = async () => {
    try {
      setLoadingProvider("slack_oidc");
      setLoading(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "slack_oidc",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err) {
      console.error("Slack sign up error:", err);
      setLoading(false);
      setLoadingProvider(null);
    }
  };

  const handleSignUpEmail = async () => {
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setError(null);
      setLoadingProvider("email");
      setLoading(true);

      const { error } = await supabase.auth.signUp({ email, password });

      if (error) {
        setError(error.message);
        setLoading(false);
        setLoadingProvider(null);
      }
    } catch (err) {
      console.error("Email sign up error:", err);
      setError("Something went wrong. Please try again.");
      setLoading(false);
      setLoadingProvider(null);
    }
  };

  return (
    <div
      style={{ fontFamily: "'Syne', 'Inter', sans-serif" }}
      className="min-h-screen bg-[#F2F2F2] flex flex-col items-center justify-center px-4 py-10"
    >
      <div className="w-full max-w-[420px] flex-1 flex flex-col justify-center">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-[52px] h-[52px] bg-[#111111] rounded-2xl flex items-center justify-center mb-5 shadow-sm">
            <LightningIcon />
          </div>
          <h1 className="text-[26px] font-semibold text-[#111111] tracking-tight leading-tight mb-2">
            Create your NeuronFlow account
          </h1>
          <p className="text-[14px] text-[#6C6C6C] max-w-[300px] leading-relaxed">
            Sign up to sync your tasks and AI models
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-[24px] border border-[#E7E7E4] shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-7">
          <div className="flex flex-col gap-3.5">
            {/* GitHub */}
            <button
              onClick={handleGithubSignUp}
              type="button"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 bg-black hover:bg-[#222222] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white text-[14px] font-medium rounded-xl py-3.5 transition-all duration-150 cursor-pointer"
            >
              <GitHubIcon size={18} />
              {loadingProvider === "github" ? "Signing up..." : "Sign up with GitHub"}
            </button>

            {/* Slack */}
            <button
              onClick={handleSlackSignUp}
              type="button"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-[#F8F8F6] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-[#111111] text-[14px] font-medium rounded-xl py-3.5 border border-[#E7E7E4] transition-all duration-150 cursor-pointer"
            >
              <SlackIcon size={18} />
              {loadingProvider === "slack_oidc" ? "Signing up..." : "Sign up with Slack"}
            </button>

            {/* Email toggle */}
            <button
              onClick={() => setToggleEmail(!toggleEmail)}
              type="button"
              className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-[#F8F8F6] active:scale-[0.99] text-[#111111] text-[14px] font-medium rounded-xl py-3.5 border border-[#E7E7E4] transition-all duration-150 cursor-pointer"
            >
              <Mail size={18} strokeWidth={2} />
              {toggleEmail ? "Sign up with Email" : "Use email to sign up"}
            </button>

            <AnimatePresence>
              {toggleEmail && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: "auto", opacity: 1, marginTop: 16 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col gap-4 p-1">
                    <div className="relative flex items-center">
                      <div className="flex-grow border-t border-[#E7E7E4]"></div>
                      <span className="flex-shrink mx-4 text-[11px] font-bold text-[#A8A8A5] uppercase tracking-widest">
                        Credentials
                      </span>
                      <div className="flex-grow border-t border-[#E7E7E4]"></div>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-[12px] font-semibold text-[#4A4A47] ml-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full px-4 py-3 bg-[#F9F9F8] border border-[#E7E7E4] rounded-xl text-[14px] outline-none transition-all focus:bg-white focus:border-orange-400 focus:ring-4 focus:ring-black/5"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center px-1">
                          <label className="text-[12px] font-semibold text-[#4A4A47]">
                            Password
                          </label>
                        </div>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 pr-11 bg-[#F9F9F8] border border-[#E7E7E4] rounded-xl text-[14px] outline-none transition-all focus:bg-white focus:border-orange-400 focus:ring-4 focus:ring-black/5"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A8A5] hover:text-[#4A4A47] transition-colors"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                          >
                            {showPassword ? (
                              <EyeOff size={16} strokeWidth={2} />
                            ) : (
                              <Eye size={16} strokeWidth={2} />
                            )}
                          </button>
                        </div>
                      </div>

                      {error && <p className="text-[12px] text-red-500 px-1">{error}</p>}

                      <button
                        onClick={handleSignUpEmail}
                        type="button"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2.5 bg-orange-500 hover:bg-orange-600 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white text-[14px] font-medium rounded-xl py-3.5 transition-all duration-150 cursor-pointer"
                      >
                        <Mail size={18} strokeWidth={2} />
                        {loadingProvider === "email" ? "Signing up..." : "Sign up with Email"}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Security Notice */}
            <div className="flex items-start gap-3 bg-[#F8F8F7] rounded-xl p-4 mt-1">
              <Shield size={20} className="text-[#A8A8A5] mt-[2px] shrink-0" />
              <div>
                <p className="text-[13px] font-semibold text-[#2F2F2F] mb-0.5">
                  Secure Authentication
                </p>
                <p className="text-[12px] text-[#8A8A87] leading-relaxed">
                  We only request read access to your public profile.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Already have an account */}
        <div className="mt-5 text-center">
          <p className="text-[13px] text-[#7A7A77]">
            Already have an account?{" "}
            <a href="/login" className="font-medium text-[#111111] hover:underline underline-offset-2">
              Log in
            </a>
          </p>
        </div>

        <p className="mt-4 text-[12px] text-[#A6A6A3] text-center leading-relaxed">
          By signing up, you agree to NeuronFlow&apos;s{" "}
          <a href="#" className="text-[#666666] underline underline-offset-2 hover:text-[#111111]">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="text-[#666666] underline underline-offset-2 hover:text-[#111111]">
            Privacy Policy
          </a>
          .
        </p>
      </div>

           {/* Footer */}
      <div className="mt-12 pt-6 border-t border-[#E7E7E4] w-full max-w-[420px] flex flex-wrap justify-center gap-8 text-[#8E8E8B]">
        <a href="#" className="flex items-center gap-2 text-[13px] font-medium transition-colors duration-200 hover:text-orange-500">
          <Database size={17} />
          <span>Database</span>
        </a>
        <a href="#" className="flex items-center gap-2 text-[13px] font-medium transition-colors duration-200 hover:text-[#181717]">
          <GitHubIcon size={17} />
          <span>GitHub</span>
        </a>
      </div>
    </div>
  );
}