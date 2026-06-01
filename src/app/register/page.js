"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import { User, Loader2, MessageSquare, Mail, Lock } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const { register, isLoading } = useAuthStore();
  const router = useRouter();

  const getStrength = (pwd) => {
    if (!pwd) {
      return {
        label: "Add password",
        width: "0%",
        color: "transparent",
        textColor: "text-slate-500",
      };
    }

    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) {
      return {
        label: "Weak",
        width: "33%",
        color: "#FB7185",
        textColor: "text-[#FB7185]",
      };
    }

    if (score === 2) {
      return {
        label: "Fair",
        width: "66%",
        color: "#FBBF24",
        textColor: "text-[#FBBF24]",
      };
    }

    return {
      label: "Strong",
      width: "100%",
      color: "#22D3EE",
      textColor: "text-cyan-300",
    };
  };

  const strength = getStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.username.trim()) {
      toast.error("Username is required");
      return;
    }

    if (!form.email.trim()) {
      toast.error("Email is required");
      return;
    }

    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    const result = await register(
      form.username.trim(),
      form.email,
      form.password
    );

    if (result.success) {
      toast.success("Account created!");
      router.push("/chat");
    } else {
      toast.error(result.message);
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
                  Start your workspace
                  <br />
                  in minutes.
                </h1>

                <p className="mt-8 max-w-[510px] text-base leading-8 text-slate-400 sm:text-lg">
                  The register page should feel simple, trustworthy,
                  <br className="hidden sm:block" />
                  and not visually heavy.
                </p>
              </div>

              {/* Professional Info Card */}
              <div className="w-full max-w-[430px] rounded-[28px] border border-white/10 bg-slate-900/45 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
                <h2 className="text-xl font-bold tracking-tight text-white">
                  Why this feels professional
                </h2>

                <div className="mt-7 space-y-5">
                  <div className="flex items-center gap-4">
                    <span className="h-5 w-5 shrink-0 rounded-full bg-emerald-400" />
                    <p className="text-base text-slate-400">
                      Large readable form fields
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="h-5 w-5 shrink-0 rounded-full bg-emerald-400" />
                    <p className="text-base text-slate-400">
                      One strong primary action
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="h-5 w-5 shrink-0 rounded-full bg-emerald-400" />
                    <p className="text-base text-slate-400">
                      Soft password strength feedback
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="h-5 w-5 shrink-0 rounded-full bg-emerald-400" />
                    <p className="text-base text-slate-400">
                      No harsh red/green overload
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT REGISTER CARD */}
          <section className="mx-auto w-full max-w-[430px]">
            <div className="flex min-h-[620px] flex-col items-center justify-center rounded-[32px] border border-white/10 bg-slate-900/70 px-8 py-10 shadow-2xl shadow-black/40 backdrop-blur-xl">
              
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
              <div className="mx-auto w-full max-w-[360px]">
                {/* Header */}
                <div>
                  <h2 className="text-[34px] font-bold leading-tight tracking-[-0.02em] text-white">
                    Create account
                  </h2>

                  <p className="mt-3 text-base leading-7 text-slate-400">
                    Join NexChat with a clean profile
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-10">
                  <div className="space-y-7">
                    
                    {/* Username */}
                    <div className="space-y-3">
                      <label
                        htmlFor="username"
                        className="block text-left text-sm font-semibold tracking-wide text-slate-300"
                      >
                        Username
                      </label>

                      <div className="mx-auto flex h-[56px] w-full items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/70 px-5 transition focus-within:border-cyan-300/60 focus-within:ring-4 focus-within:ring-cyan-300/10">
                        <User className="h-5 w-5 shrink-0 text-slate-400" />

                        <input
                          id="username"
                          name="username"
                          type="text"
                          autoComplete="username"
                          placeholder="sana"
                          value={form.username}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              username: e.target.value.replace(/\s+/g, ""),
                            })
                          }
                          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm leading-[56px] text-white outline-none placeholder:text-white/50 focus:ring-0"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div className="space-y-3">
                      <label
                        htmlFor="email"
                        className="block text-left text-sm font-semibold tracking-wide text-slate-300"
                      >
                        Email address
                      </label>

                      <div className="mx-auto flex h-[56px] w-full items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/70 px-5 transition focus-within:border-cyan-300/60 focus-within:ring-4 focus-within:ring-cyan-300/10">
                        <Mail className="h-5 w-5 shrink-0 text-slate-400" />

                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          placeholder="sana@example.com"
                          value={form.email}
                          onChange={(e) =>
                            setForm({ ...form, email: e.target.value })
                          }
                          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm leading-[56px] text-white outline-none placeholder:text-white/50 focus:ring-0"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-3">
                      <label
                        htmlFor="password"
                        className="block text-left text-sm font-semibold tracking-wide text-slate-300"
                      >
                        Password
                      </label>

                      <div className="mx-auto flex h-[56px] w-full items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/70 px-5 transition focus-within:border-cyan-300/60 focus-within:ring-4 focus-within:ring-cyan-300/10">
                        <Lock className="h-5 w-5 shrink-0 text-slate-400" />

                        <input
                          id="password"
                          name="password"
                          type="password"
                          autoComplete="new-password"
                          placeholder="••••••••"
                          value={form.password}
                          onChange={(e) =>
                            setForm({ ...form, password: e.target.value })
                          }
                          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm leading-[56px] text-white outline-none placeholder:text-white/50 focus:ring-0"
                        />
                      </div>
                    </div>

                    {/* Password Strength */}
                    <div className="space-y-3 pt-1">
                      <div className="flex items-center justify-between text-sm font-semibold tracking-wide">
                        <span className="text-slate-400">
                          Password strength
                        </span>

                        <span className={strength.textColor}>
                          {strength.label}
                        </span>
                      </div>

                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700/70">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: strength.width,
                            background: strength.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="mx-auto mt-10 flex h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 text-sm font-bold text-white shadow-lg shadow-violet-950/35 transition hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-violet-400/20 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-white" />
                        Creating...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </button>
                </form>

                <p className="mt-8 text-center text-sm text-slate-400">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-semibold text-cyan-300 transition hover:text-cyan-200"
                  >
                    Sign in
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