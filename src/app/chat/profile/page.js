"use client";
import { useState, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import Sidebar from "@/components/layout/Sidebar";
import RoomsList from "@/components/rooms/RoomsList";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { User, Mail, FileText, Camera, Loader2, Save, Shield, Clock } from "lucide-react";

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ username: user?.username || "", bio: user?.bio || "" });
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef(null);

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.bio.length > 150) {
      toast.error("Bio cannot exceed 150 characters");
      return;
    }
    setIsSaving(true);
    try {
      const { data } = await api.put("/auth/profile", form);
      updateUser(data.user);
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File exceeds 5MB limit");
      return;
    }
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data: uploadData } = await api.post("/upload", formData);
      const { data } = await api.put("/auth/profile", { avatar: uploadData.fileUrl });
      updateUser(data.user);
      toast.success("Avatar updated!");
    } catch {
      toast.error("Failed to upload avatar");
    } finally {
      setIsUploading(false);
    }
  };

  const isBioTooLong = form.bio.length > 150;

  return (
    <div
      className="h-screen w-full flex flex-col md:flex-row gap-3 p-3 pb-20 md:p-4 lg:gap-4 lg:p-5 overflow-hidden"
      style={{
        background: "#060912",
        backgroundImage: `
          radial-gradient(ellipse 60% 50% at 20% 10%, rgba(124,58,237,0.10) 0%, transparent 60%),
          radial-gradient(ellipse 40% 50% at 85% 80%, rgba(34,211,238,0.06) 0%, transparent 60%)
        `,
      }}
    >
      <Sidebar />
      <div className="hidden md:block w-[260px] shrink-0 h-full">
        <RoomsList />
      </div>

      {/* Main Content */}
      <div
        className="flex-1 flex flex-col min-w-0 h-full overflow-hidden"
        style={{
          background: "rgba(14, 21, 37, 0.78)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "22px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 px-6 shrink-0"
          style={{ height: 60, borderBottom: "1px solid rgba(255,255,255,0.07)" }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: "rgba(124,58,237,0.14)",
              border: "1px solid rgba(124,58,237,0.28)",
            }}
          >
            <User className="w-4 h-4 text-violet-400" strokeWidth={2} />
          </div>
          <div>
            <h2 className="text-white font-bold text-sm leading-tight">Profile Settings</h2>
            <p className="text-slate-500 text-[11px] mt-0.5">Manage your account and preferences</p>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-6 flex items-start justify-center">
          <div className="w-full max-w-2xl animate-fadeInUp">

            {/* Profile Card */}
            <div
              className="rounded-2xl p-7"
              style={{
                background: "rgba(26, 34, 53, 0.60)",
                border: "1px solid rgba(255,255,255,0.07)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.30)",
              }}
            >
              <div className="flex flex-col md:flex-row gap-8 items-start">

                {/* Avatar Panel */}
                <div className="w-full md:w-44 flex flex-col items-center text-center shrink-0">
                  <div className="relative group mb-3">
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl font-extrabold overflow-hidden"
                      style={{
                        background: "linear-gradient(135deg, #7C3AED, #2563EB)",
                        border: "3px solid rgba(124,58,237,0.40)",
                        boxShadow: "0 0 24px rgba(124,58,237,0.30)",
                      }}
                    >
                      {user?.avatar ? (
                        <img
                          src={`${process.env.NEXT_PUBLIC_SOCKET_URL}${user.avatar}`}
                          alt="avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        user?.username?.[0]?.toUpperCase()
                      )}
                    </div>

                    <label
                      className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110"
                      style={{
                        background: "linear-gradient(135deg, #7C3AED, #2563EB)",
                        border: "2px solid #060912",
                        boxShadow: "0 4px 12px rgba(124,58,237,0.40)",
                      }}
                    >
                      {isUploading ? (
                        <Loader2 className="w-3 h-3 text-white animate-spin" />
                      ) : (
                        <Camera className="w-3 h-3 text-white" strokeWidth={2} />
                      )}
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="text-xs font-bold text-violet-400 hover:text-violet-300 transition"
                  >
                    Upload photo
                  </button>
                  <p className="text-[10px] text-slate-500 mt-1">JPG or PNG, max 5MB</p>

                  <div className="mt-5 w-full space-y-1.5">
                    <p className="text-xs font-bold text-white">@{user?.username}</p>
                    <p className="text-[11px] text-slate-500 break-all">{user?.email}</p>
                  </div>
                </div>

                {/* Form Panel */}
                <form onSubmit={handleSave} className="flex-1 w-full space-y-5">

                  {/* Username */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Username
                    </label>
                    <div
                      className="flex h-[46px] items-center gap-3 rounded-2xl px-4 transition-all duration-200"
                      style={{
                        background: "rgba(6,9,18,0.65)",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "rgba(34,211,238,0.35)";
                        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(34,211,238,0.08)";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      <User className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={2} />
                      <input
                        type="text"
                        value={form.username}
                        onChange={(e) =>
                          setForm({ ...form, username: e.target.value.replace(/\s+/g, "") })
                        }
                        className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Email (read-only) */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Email address
                    </label>
                    <div
                      className="flex h-[46px] items-center gap-3 rounded-2xl px-4 cursor-not-allowed"
                      style={{
                        background: "rgba(6,9,18,0.40)",
                        border: "1px solid rgba(255,255,255,0.05)",
                      }}
                    >
                      <Mail className="w-4 h-4 text-slate-600 shrink-0" strokeWidth={2} />
                      <span className="text-sm text-slate-500 flex-1 select-all">{user?.email}</span>
                      <span
                        className="text-[10px] font-medium px-2 py-0.5 rounded-lg"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          color: "#64748B",
                          border: "1px solid rgba(255,255,255,0.06)",
                        }}
                      >
                        Read only
                      </span>
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Bio
                    </label>
                    <div
                      className="rounded-2xl px-4 py-3 transition-all duration-200"
                      style={{
                        background: "rgba(6,9,18,0.65)",
                        border: `1px solid ${isBioTooLong ? "rgba(251,113,133,0.40)" : "rgba(255,255,255,0.08)"}`,
                      }}
                      onFocus={(e) => {
                        if (!isBioTooLong) {
                          e.currentTarget.style.borderColor = "rgba(34,211,238,0.35)";
                          e.currentTarget.style.boxShadow = "0 0 0 3px rgba(34,211,238,0.08)";
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = isBioTooLong ? "rgba(251,113,133,0.40)" : "rgba(255,255,255,0.08)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      <textarea
                        value={form.bio}
                        onChange={(e) => setForm({ ...form, bio: e.target.value })}
                        placeholder="Tell people a bit about yourself…"
                        rows={3}
                        className="w-full bg-transparent text-sm text-white placeholder-slate-600 focus:outline-none resize-none"
                      />
                    </div>
                    <p
                      className={`text-[10px] font-bold text-right mt-1.5 tracking-wider ${isBioTooLong ? "text-rose-400 animate-pulse" : "text-slate-500"}`}
                    >
                      {form.bio.length} / 150
                    </p>
                  </div>

                  {/* Save Button */}
                  <button
                    type="submit"
                    disabled={isSaving || isBioTooLong}
                    className="nex-btn px-8"
                    style={{ height: 46, borderRadius: 14, width: "auto" }}
                  >
                    {isSaving ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                    ) : (
                      <><Save className="w-4 h-4" /> Save Changes</>
                    )}
                  </button>
                </form>
              </div>

              {/* Account Info */}
              <div
                className="mt-7 pt-6 space-y-3"
                style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
              >
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Account</h3>
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={2} />
                  <span className="text-sm text-slate-400">Account secured with JWT authentication</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-cyan-400 shrink-0" strokeWidth={2} />
                  <span className="text-sm text-slate-400">Session expires in 7 days</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
