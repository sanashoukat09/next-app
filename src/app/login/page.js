"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import {
  Loader2,
  MessageSquare,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Zap,
  Shield,
  Users,
} from "lucide-react";

const FEATURES = [
  { icon: Zap, text: "Real-time messaging", color: "#A78BFA" },
  { icon: Shield, text: "JWT secured & encrypted", color: "#34D399" },
  { icon: Users, text: "Rooms & direct messages", color: "#22D3EE" },
];

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [inlineError, setInlineError] = useState("");

  const { login, isLoading } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setInlineError("");

    if (!form.email.trim() || !form.password.trim()) {
      const message = "Please enter both email and password.";
      setInlineError(message);
      toast.error(message);
      return;
    }

    const result = await login(form.email, form.password);

    if (result.success) {
      toast.success("Welcome back!");
      router.push("/chat");
    } else {
      const message = result.message || "Incorrect email or password. Please try again.";
      setInlineError(message);
      toast.error(message);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden relative flex items-center justify-center bg-[#060912]">

      {/* Animated orb backgrounds */}
      <div
        className="nex-orb nex-orb-violet animate-float"
        style={{ width: 600, height: 600, top: "-15%", right: "-5%", opacity: 0.7 }}
      />
      <div
        className="nex-orb nex-orb-cyan animate-float-rev"
        style={{ width: 500, height: 500, bottom: "-10%", left: "-8%", opacity: 0.6 }}
      />
      <div
        className="nex-orb"
        style={{
          width: 300, height: 300, top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse 70% 80% at 50% 50%, black, transparent)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 80% at 50% 50%, black, transparent)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-12 lg:px-14">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_420px] lg:gap-20">

          {/* ── LEFT HERO ── */}
          <section className="flex flex-col gap-10 lg:gap-12 animate-fadeInUp" style={{ animationDelay: "0ms" }}>

            {/* Brand */}
            <div className="flex items-center gap-3.5">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg"
                style={{ background: "linear-gradient(135deg, #7C3AED, #2563EB)" }}
              >
                <MessageSquare className="h-6 w-6 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">NexChat</span>
            </div>

            {/* Headline */}
            <div>
              <h1
                className="text-[44px] font-extrabold leading-[1.10] tracking-[-0.04em] sm:text-[54px] lg:text-[62px]"
                style={{
                  background: "linear-gradient(135deg, #fff 30%, rgba(203,213,225,0.75) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Connect with your{" "}
                <span
                  style={{
                    background: "linear-gradient(135deg, #A78BFA 0%, #60A5FA 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  team
                </span>
                <br />in real time.
              </h1>

              <p className="mt-6 max-w-[480px] text-base leading-8 text-slate-400 sm:text-lg">
                A beautifully crafted workspace for modern teams — fast, secure, and distraction free.
              </p>
            </div>

            {/* Feature Pills */}
            <div className="flex flex-col gap-3">
              {FEATURES.map(({ icon: Icon, text, color }) => (
                <div key={text} className="flex items-center gap-3.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      background: `${color}14`,
                      borderColor: `${color}28`,
                    }}
                  >
                    <Icon className="h-4 w-4" style={{ color }} strokeWidth={2} />
                  </div>
                  <span className="text-sm font-medium text-slate-300">{text}</span>
                </div>
              ))}
            </div>
          </section>

          {/* ── RIGHT CARD ── */}
          <section className="mx-auto w-full max-w-[420px] animate-fadeInUp" style={{ animationDelay: "80ms" }}>
            <div
              className="flex flex-col rounded-[28px] shadow-2xl"
              style={{
                background: "rgba(14, 21, 37, 0.82)",
                backdropFilter: "blur(24px) saturate(180%)",
                WebkitBackdropFilter: "blur(24px) saturate(180%)",
                border: "1px solid rgba(255,255,255,0.10)",
                boxShadow: "0 32px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.07)",
                padding: "40px 32px 44px 32px",
              }}
            >
              {/* Mobile Brand */}
              <div className="mb-8 flex flex-col items-center text-center lg:hidden">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{ background: "linear-gradient(135deg, #7C3AED, #2563EB)" }}
                >
                  <MessageSquare className="h-6 w-6 text-white" strokeWidth={2.5} />
                </div>
                <p className="mt-3 text-xl font-bold text-white">NexChat</p>
              </div>

              {/* Header */}
              <div className="mb-7">
                <h2 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-white">
                  Welcome back
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Sign in to continue to NexChat
                </p>
              </div>

              {/* Error */}
              {inlineError && (
                <div
                  className="mb-6 rounded-2xl px-4 py-3 text-sm leading-relaxed text-rose-300 animate-fadeIn"
                  style={{
                    background: "rgba(251,113,133,0.08)",
                    border: "1px solid rgba(251,113,133,0.20)",
                  }}
                >
                  {inlineError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-5.5">
                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                  >
                    Email address
                  </label>
                  <div
                    className="flex h-[54px] w-full items-center gap-3 rounded-2xl px-4.5 transition-all duration-200"
                    style={{
                      background: "rgba(6,9,18,0.70)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "rgba(34,211,238,0.40)";
                      e.currentTarget.style.boxShadow = "0 0 0 3px rgba(34,211,238,0.10)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <Mail className="h-4.5 w-4.5 shrink-0 text-slate-500" style={{ display: "block" }} />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => {
                        setInlineError("");
                        setForm({ ...form, email: e.target.value });
                      }}
                      className="min-w-0 flex-1 bg-transparent text-[14.5px] text-white placeholder-slate-600 focus:outline-none py-1.5 p-0 m-0 border-none leading-none self-center"
                      style={{ height: "auto", border: "none", outline: "none", boxShadow: "none" }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                  >
                    Password
                  </label>
                  <div
                    className="flex h-[54px] w-full items-center gap-3 rounded-2xl px-4.5 transition-all duration-200"
                    style={{
                      background: "rgba(6,9,18,0.70)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "rgba(34,211,238,0.40)";
                      e.currentTarget.style.boxShadow = "0 0 0 3px rgba(34,211,238,0.10)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <Lock className="h-4.5 w-4.5 shrink-0 text-slate-500" style={{ display: "block" }} />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={form.password}
                      onChange={(e) => {
                        setInlineError("");
                        setForm({ ...form, password: e.target.value });
                      }}
                      className="min-w-0 flex-1 bg-transparent text-[14.5px] text-white placeholder-slate-600 focus:outline-none py-1.5 p-0 m-0 border-none leading-none self-center"
                      style={{ height: "auto", border: "none", outline: "none", boxShadow: "none" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="shrink-0 rounded-lg p-1 text-slate-500 transition hover:text-slate-300 focus:outline-none cursor-pointer flex items-center justify-center"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="nex-btn mt-3 w-full"
                  style={{ height: 52, borderRadius: 16 }}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing in…
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>

              <p className="mt-8 text-center text-sm text-slate-400">
                New here?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-cyan-400 transition hover:text-cyan-300"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}