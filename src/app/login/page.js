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
} from "lucide-react";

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
      const message =
        result.message || "Incorrect email or password. Please try again.";
      setInlineError(message);
      toast.error(message);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#070B18] text-white">
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(124,58,237,0.20),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(34,211,238,0.10),transparent_36%)]">
        <div className="mx-auto grid min-h-screen w-full max-w-6xl grid-cols-1 items-center gap-14 px-8 py-10 sm:px-10 lg:grid-cols-[540px_430px] lg:gap-24 lg:px-14">
          
          {/* LEFT HERO */}
          <section className="mx-auto flex min-h-[560px] w-full max-w-[540px] flex-col justify-center lg:mx-0 lg:pl-2">
            <div className="flex flex-col gap-14">
              
              {/* Logo */}
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-950/40">
                  <MessageSquare
                    className="h-7 w-7 text-white"
                    strokeWidth={2.4}
                  />
                </div>

                <span className="text-2xl font-semibold tracking-tight text-white">
                  NexChat
                </span>
              </div>

              {/* Hero Text */}
              <div>
                <h1 className="max-w-[540px] text-[42px] font-bold leading-[1.14] tracking-[-0.035em] text-white sm:text-5xl lg:text-[52px]">
                  Cool conversations,
                  <br />
                  clean workspace.
                </h1>

                <p className="mt-8 max-w-[510px] text-base leading-8 text-slate-400 sm:text-lg">
                  A calm glass-style chat interface with high contrast,
                  <br className="hidden sm:block" />
                  soft surfaces, and modern cyan-violet accents.
                </p>
              </div>

              {/* Badge Pills */}
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold leading-none text-white shadow-lg shadow-violet-950/30">
                  Real-time chat
                </span>

                <span className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold leading-none text-white shadow-lg shadow-emerald-950/20">
                  JWT secured
                </span>

                <span className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold leading-none text-white shadow-lg shadow-cyan-950/20">
                  Modern rooms
                </span>
              </div>
            </div>
          </section>

          {/* LOGIN CARD */}
          <section className="mx-auto w-full max-w-[430px]">
            <div className="flex min-h-[560px] flex-col items-center justify-center rounded-[32px] border border-white/10 bg-slate-900/70 px-8 py-10 shadow-2xl shadow-black/40 backdrop-blur-xl">
              
              {/* Mobile Brand */}
              <div className="mb-8 flex flex-col items-center text-center lg:hidden">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-950/40">
                  <MessageSquare
                    className="h-7 w-7 text-white"
                    strokeWidth={2.4}
                  />
                </div>

                <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">
                  NexChat
                </h1>
              </div>

              {/* Centered Inner Content */}
              <div className="mx-auto w-full max-w-[360px] text-center">
                {/* Header */}
                <div>
                  <h2 className="text-[34px] font-bold leading-tight tracking-[-0.02em] text-white">
                    Welcome back
                  </h2>

                  <p className="mt-4 text-base leading-7 text-slate-400">
                    Sign in to continue to NexChat
                  </p>
                </div>

                {/* Error */}
                {inlineError && (
                  <div className="mt-8 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm leading-5 text-rose-200">
                    {inlineError}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-14">
                  <div className="space-y-9">
                    {/* Email */}
                    <div className="space-y-3.5">
                      <label
                        htmlFor="email"
                        className="block text-left text-sm font-semibold tracking-wide text-slate-300"
                      >
                        Email address
                      </label>

                      <div className="mx-auto flex h-[58px] w-full items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/70 px-5 transition focus-within:border-cyan-300/60 focus-within:ring-4 focus-within:ring-cyan-300/10">
                        <Mail className="h-5 w-5 shrink-0 text-slate-400" />

                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          placeholder="sana@example.com"
                          value={form.email}
                          onChange={(e) => {
                            setInlineError("");
                            setForm({ ...form, email: e.target.value });
                          }}
                          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm leading-[58px] text-white outline-none placeholder:text-white/50 focus:ring-0"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-3.5">
                      <label
                        htmlFor="password"
                        className="block text-left text-sm font-semibold tracking-wide text-slate-300"
                      >
                        Password
                      </label>

                      <div className="mx-auto flex h-[58px] w-full items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/70 px-5 transition focus-within:border-cyan-300/60 focus-within:ring-4 focus-within:ring-cyan-300/10">
                        <Lock className="h-5 w-5 shrink-0 text-slate-400" />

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
                          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm leading-[58px] text-white outline-none placeholder:text-white/50 focus:ring-0"
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((value) => !value)}
                          className="shrink-0 -mr-2 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-300/30"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="mx-auto mt-14 flex h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-sm font-bold text-white shadow-lg shadow-violet-950/35 transition hover:from-violet-500 hover:to-blue-500 focus:outline-none focus:ring-4 focus:ring-violet-400/20 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-white" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </button>
                </form>

                <p className="mt-11 text-center text-sm text-slate-400">
                  New here?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-cyan-300 transition hover:text-cyan-200"
                  >
                    Create an account
                  </Link>
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}