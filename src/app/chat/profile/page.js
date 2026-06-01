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
    <div className="flex h-screen bg-[#f0f2f5] text-[#1a1e2c] overflow-hidden font-sans">
      <Sidebar />
      <RoomsList />

      <div className="flex-1 overflow-y-auto bg-white flex flex-col min-w-0">

        {/* Header */}
        <div className="h-16 border-b border-[#e4e8f0] flex items-center px-8 bg-white shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 bg-[#f7f8fa] rounded-xl flex items-center justify-center border border-[#e4e8f0]">
              <User className="w-4 h-4 text-[#1b63d4]" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-[#1a1e2c] font-bold text-sm leading-tight">Profile Settings</h2>
              <p className="text-[#8a94a8] text-[11px] mt-0.5">Manage your account and preferences</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#f7f8fa] flex items-start justify-center">
          <div className="w-full max-w-2xl bg-white border border-[#e4e8f0] rounded-2xl p-8 shadow-[0_4px_24px_rgba(0,0,0,0.05)]">

            <div className="flex flex-col md:flex-row gap-8 items-start">

              {/* Avatar Panel */}
              <div className="w-full md:w-44 flex flex-col items-center text-center shrink-0">
                <div className="relative group mb-3">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#1b63d4] to-[#5b4fd4] flex items-center justify-center text-white text-3xl font-extrabold overflow-hidden border-2 border-[#e4e8f0] shadow-md">
                    {user?.avatar ? (
                      <img src={`${process.env.NEXT_PUBLIC_SOCKET_URL}${user.avatar}`} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      user?.username?.[0]?.toUpperCase()
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 w-7 h-7 bg-[#1b63d4] hover:bg-[#1550b0] border-2 border-white rounded-full flex items-center justify-center cursor-pointer transition shadow-md">
                    {isUploading ? (
                      <Loader2 className="w-3 h-3 text-white animate-spin" />
                    ) : (
                      <Camera className="w-3 h-3 text-white" strokeWidth={2} />
                    )}
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="text-xs text-[#1b63d4] hover:text-[#1550b0] font-bold transition"
                >
                  Upload photo
                </button>
                <p className="text-[10px] text-[#8a94a8] mt-1">JPG or PNG, max 5MB</p>

                <div className="mt-5 w-full space-y-2">
                  <p className="text-xs font-bold text-[#1a1e2c]">{user?.username}</p>
                  <p className="text-[11px] text-[#8a94a8] break-all">{user?.email}</p>
                </div>
              </div>

              {/* Form Panel */}
              <form onSubmit={handleSave} className="flex-1 w-full space-y-5">

                <div>
                  <label className="block text-xs font-bold text-[#1a1e2c] mb-1.5">Username</label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value.replace(/\s+/g, "") })}
                    className="w-full bg-white border border-[#e4e8f0] rounded-lg px-3.5 h-[44px] text-sm text-[#1a1e2c] focus:outline-none focus:border-[#1b63d4] focus:ring-2 focus:ring-[#1b63d4]/15 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1a1e2c] mb-1.5">Email address</label>
                  <div className="flex items-center bg-[#f7f8fa] border border-[#e4e8f0] rounded-lg px-3.5 h-[44px] cursor-not-allowed">
                    <Mail className="w-4 h-4 text-[#8a94a8] shrink-0 mr-2" strokeWidth={2} />
                    <span className="text-sm text-[#8a94a8] select-all">{user?.email}</span>
                    <span className="ml-auto text-[10px] text-[#8a94a8] bg-[#f0f2f5] px-2 py-0.5 rounded font-medium">Read only</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1a1e2c] mb-1.5">Bio</label>
                  <div className={`flex items-start bg-white border rounded-lg px-3.5 py-3 transition ${
                    isBioTooLong ? "border-[#ef4444]" : "border-[#e4e8f0] focus-within:border-[#1b63d4] focus-within:ring-2 focus-within:ring-[#1b63d4]/15"
                  }`}>
                    <textarea
                      value={form.bio}
                      onChange={(e) => setForm({ ...form, bio: e.target.value })}
                      placeholder="Tell people a bit about yourself..."
                      rows={3}
                      className="w-full bg-transparent text-sm text-[#1a1e2c] placeholder-[#a8b0c0] focus:outline-none resize-none"
                    />
                  </div>
                  <p className={`text-[10px] font-bold text-right mt-1 tracking-wider ${
                    isBioTooLong ? "text-[#ef4444] animate-pulse" : "text-[#8a94a8]"
                  }`}>
                    {form.bio.length} / 150
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSaving || isBioTooLong}
                  className="h-[44px] bg-[#1b63d4] hover:bg-[#1550b0] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm px-8 rounded-lg transition flex items-center gap-2 shadow-[0_2px_8px_rgba(27,99,212,0.25)]"
                >
                  {isSaving ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="w-4 h-4" /> Save changes</>
                  )}
                </button>
              </form>
            </div>

            {/* Account Info */}
            <div className="mt-8 pt-6 border-t border-[#e4e8f0] space-y-3">
              <h3 className="text-xs font-bold text-[#1a1e2c] uppercase tracking-wider">Account</h3>
              <div className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-[#22c98a] shrink-0" strokeWidth={2} />
                <span className="text-sm text-[#5a6275]">Account secured with JWT authentication</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#1b63d4] shrink-0" strokeWidth={2} />
                <span className="text-sm text-[#5a6275]">Session expires in 7 days</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
