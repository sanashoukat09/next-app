"use client";
import { useAuthStore } from "@/store/authStore";
import { useSocketStore } from "@/store/socketStore";
import { useChatStore } from "@/store/chatStore";
import { MessageSquare, Hash, LogOut, User, Search, Bell } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { onlineUsers } = useSocketStore();
  const { unreadCounts } = useChatStore();
  const pathname = usePathname();

  const isOnline = onlineUsers.includes(user?.id);
  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  const navItems = [
    { href: "/chat", icon: Hash, label: "Channels" },
    { href: "/chat/dms", icon: MessageSquare, label: "Direct Messages" },
    { href: "/chat/search", icon: Search, label: "Search" },
    { href: "/chat/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="w-20 bg-[#111827]/72 backdrop-blur-xl border border-white/10 rounded-[28px] flex flex-col items-center py-6 gap-5 shrink-0 z-20 relative shadow-2xl">

      {/* Brand Logo */}
      <Link
        href="/chat"
        className="w-11 h-11 bg-gradient-to-br from-violet-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-200 border border-white/10 relative group mb-1 shrink-0"
      >
        <MessageSquare className="w-5 h-5 text-white" strokeWidth={2.5} />
        <span className="absolute left-[65px] bg-slate-900 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-2xl">
          NexChat
        </span>
      </Link>

      <div className="w-8 h-[1px] bg-white/10 shrink-0" />

      {/* Nav Items */}
      <div className="flex flex-col gap-3.5 w-full items-center">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-250 group relative border ${
                isActive
                  ? "bg-[#070B18]/70 border-[#22D3EE]/30 text-[#22D3EE] shadow-md shadow-[#22D3EE]/5"
                  : "bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:border-white/5 hover:text-white"
              }`}
            >
              <Icon
                className="w-5 h-5 transition-all duration-200"
                strokeWidth={2}
              />
              <span className="absolute left-[65px] bg-slate-900 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-2xl">
                {label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Notifications */}
      <Link
        href="/chat/notifications"
        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-250 group relative border ${
          pathname === "/chat/notifications"
            ? "bg-[#070B18]/70 border-[#22D3EE]/30 text-[#22D3EE] shadow-md shadow-[#22D3EE]/5"
            : "bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:border-white/5 hover:text-white"
        }`}
      >
        <Bell
          className={`w-5 h-5 transition-all duration-200 ${
            totalUnread > 0 && pathname !== "/chat/notifications"
              ? "text-rose-400"
              : ""
          }`}
          strokeWidth={2}
        />
        {totalUnread > 0 && (
          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-bold shadow-md border border-slate-900">
            {totalUnread > 99 ? "99+" : totalUnread}
          </span>
        )}
        <span className="absolute left-[65px] bg-slate-900 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-2xl">
          Notifications
        </span>
      </Link>

      <div className="flex-1" />

      {/* Avatar Profile */}
      <Link href="/chat/profile" className="relative group hover:scale-105 transition-all duration-200 shrink-0">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden border-2 border-white/10 shadow-md hover:ring-2 hover:ring-[#22D3EE]/25 transition">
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
        <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-950 shadow-sm ${
          isOnline ? "bg-[#34D399]" : "bg-slate-500"
        }`} />
        <span className="absolute left-[58px] bg-slate-900 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-2xl">
          @{user?.username}
        </span>
      </Link>

      {/* Sign Out */}
      <button
        onClick={logout}
        className="w-11 h-11 bg-transparent hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded-2xl flex items-center justify-center transition-all duration-250 group relative active:scale-95 shrink-0 cursor-pointer"
      >
        <LogOut className="w-5 h-5 text-slate-400 group-hover:text-rose-400 transition-all duration-200" strokeWidth={2} />
        <span className="absolute left-[65px] bg-slate-900 text-rose-400 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-rose-500/20 z-50 shadow-2xl">
          Sign out
        </span>
      </button>
    </div>
  );
}
