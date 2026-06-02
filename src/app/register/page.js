"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import {
  User,
  Loader2,
  MessageSquare,
  Mail,
  Lock,
  CheckCircle2,
  Star,
} from "lucide-react";

const HIGHLIGHTS = [
  { icon: CheckCircle2, text: "Free to join, no credit card needed", color: "#34D399" },
  { icon: CheckCircle2, text: "Create or join unlimited channels", color: "#34D399" },
  { icon: CheckCircle2, text: "Send files, images & direct messages", color: "#34D399" },
  { icon: Star, text: "JWT-secured with 7-day sessions", color: "#FBBF24" },
];

export default function RegisterPage() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const { register, isLoading } = useAuthStore();
  const router = useRouter();

  const getStrength = (pwd) => {
    if (!pwd) {
      return { label: "Add password", width: "0%", color: "transparent", textColor: "text-slate-500" };
    }
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { label: "Weak", width: "33%", color: "#FB7185", textColor: "text-rose-400" };
    if (score === 2) return { label: "Fair", width: "66%", color: "#FBBF24", textColor: "text-yellow-400" };
    return { label: "Strong", width: "100%", color: "#34D399", textColor: "text-emerald-400" };
  };

  const strength = getStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.username.trim()) { toast.error("Username is required"); return; }
    if (!form.email.trim()) { toast.error("Email is required"); return; }
    if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }

    const result = await register(form.username.trim(), form.email, form.password);

    if (result.success) {
      toast.success("Account created!");
      router.push("/chat");
    } else {
      toast.error(result.message);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden relative flex items-center justify-center bg-[#060912]">

      {/* Orbs */}
      <div
        className="nex-orb nex-orb-violet animate-float"
        style={{ width: 650, height: 650, top: "-20%", left: "-8%", opacity: 0.6 }}
      />
      <div
        className="nex-orb nex-orb-cyan animate-float-rev"
        style={{ width: 450, height: 450, bottom: "-5%", right: "-5%", opacity: 0.55 }}
      />

      {/* Grid */}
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
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_440px] lg:gap-20">

          {/* ── LEFT HERO ── */}
          <section className="flex flex-col gap-10 animate-fadeInUp" style={{ animationDelay: "0ms" }}>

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
                Your workspace,{" "}
                <span
                  style={{
                    background: "linear-gradient(135deg, #34D399 0%, #22D3EE 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  ready
                </span>
                <br />in minutes.
              </h1>

              <p className="mt-6 max-w-[480px] text-base leading-8 text-slate-400 sm:text-lg">
                Join thousands of teams already using NexChat to communicate faster and smarter.
              </p>
            </div>

            {/* Highlights */}
            <div className="flex flex-col gap-3.5">
              {HIGHLIGHTS.map(({ icon: Icon, text, color }) => (
                <div key={text} className="flex items-center gap-3.5">
                  <Icon className="h-5 w-5 shrink-0" style={{ color }} strokeWidth={2} />
                  <span className="text-sm font-medium text-slate-300">{text}</span>
                </div>
              ))}
            </div>
          </section>

          {/* ── RIGHT CARD ── */}
          <section className="mx-auto w-full max-w-[440px] animate-fadeInUp" style={{ animationDelay: "80ms" }}>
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
                  Create account
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Join NexChat and start collaborating today
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {/* Username */}
                <div>
                  <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Username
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
                    <User className="h-4.5 w-4.5 shrink-0 text-slate-500" style={{ display: "block" }} />
                    <input
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      placeholder="sana"
                      value={form.username}
                      onChange={(e) =>
                        setForm({ ...form, username: e.target.value.replace(/\s+/g, "") })
                      }
                      className="min-w-0 flex-1 bg-transparent text-[14.5px] text-white placeholder-slate-600 focus:outline-none py-1.5 p-0 m-0 border-none leading-none self-center"
                      style={{ height: "auto", border: "none", outline: "none", boxShadow: "none" }}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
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
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="min-w-0 flex-1 bg-transparent text-[14.5px] text-white placeholder-slate-600 focus:outline-none py-1.5 p-0 m-0 border-none leading-none self-center"
                      style={{ height: "auto", border: "none", outline: "none", boxShadow: "none" }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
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
                      type="password"
                      autoComplete="new-password"
                      placeholder="Min. 6 characters"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="min-w-0 flex-1 bg-transparent text-[14.5px] text-white placeholder-slate-600 focus:outline-none py-1.5 p-0 m-0 border-none leading-none self-center"
                      style={{ height: "auto", border: "none", outline: "none", boxShadow: "none" }}
                    />
                  </div>

                  {/* Password strength */}
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-500">Password strength</span>
                      <span className={`text-[11px] font-bold ${strength.textColor}`}>
                        {strength.label}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full transition-all duration-400"
                        style={{ width: strength.width, background: strength.color }}
                      />
                    </div>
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
                      Creating account…
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>
              </form>

              <p className="mt-8 text-center text-sm text-slate-400">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-cyan-400 transition hover:text-cyan-300">
                  Sign in
                </Link>
              </p>
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}