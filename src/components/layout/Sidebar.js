"use client";
import { useAuthStore } from "@/store/authStore";
import { useSocketStore } from "@/store/socketStore";
import { useChatStore } from "@/store/chatStore";
import { MessageSquare, Hash, LogOut, User, Search, Bell } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/chat",               icon: Hash,         label: "Channels" },
  { href: "/chat/dms",           icon: MessageSquare, label: "Direct Messages" },
  { href: "/chat/search",        icon: Search,        label: "Search" },
  { href: "/chat/profile",       icon: User,          label: "Profile" },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { onlineUsers } = useSocketStore();
  const { unreadCounts } = useChatStore();
  const pathname = usePathname();

  const isOnline = onlineUsers.includes(user?.id);
  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  return (
    <aside
      className="fixed bottom-0 left-0 right-0 h-16 w-full flex flex-row items-center justify-around px-2.5 z-40 border-t border-white/8 rounded-t-[20px] rounded-b-none md:relative md:bottom-auto md:left-auto md:right-auto md:h-full md:w-[72px] md:flex-col md:py-5 md:gap-4 md:rounded-[22px] md:justify-start md:border md:border-white/8 shadow-2xl shrink-0"
      style={{
        background: "rgba(14, 21, 37, 0.85)",
        backdropFilter: "blur(24px) saturate(180%)",
        WebkitBackdropFilter: "blur(24px) saturate(180%)",
      }}
    >

      {/* Brand Logo */}
      <Link
        href="/chat"
        className="group relative hidden md:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-200 hover:scale-105"
        style={{
          background: "linear-gradient(135deg, #7C3AED, #2563EB)",
          boxShadow: "0 4px 16px rgba(124,58,237,0.35)",
        }}
        title="NexChat"
      >
        <MessageSquare className="h-5 w-5 text-white" strokeWidth={2.5} />

        {/* Tooltip */}
        <span
          className="pointer-events-none absolute left-[56px] whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-semibold opacity-0 transition-all duration-200 hidden md:group-hover:opacity-100"
          style={{
            background: "rgba(14,21,37,0.96)",
            border: "1px solid rgba(255,255,255,0.10)",
            color: "#F1F5F9",
            boxShadow: "0 8px 24px rgba(0,0,0,0.40)",
            backdropFilter: "blur(12px)",
          }}
        >
          NexChat
        </span>
      </Link>

      {/* Divider */}
      <div className="hidden md:block h-px w-9 shrink-0" style={{ background: "rgba(255,255,255,0.07)" }} />

      {/* Nav items */}
      <div className="flex flex-row justify-around w-full gap-0 md:flex-col md:gap-2 md:items-center">
        {NAV.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="group relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200"
              style={
                isActive
                  ? {
                      background: "rgba(124,58,237,0.18)",
                      border: "1px solid rgba(124,58,237,0.35)",
                      color: "#A78BFA",
                      boxShadow: "0 0 16px rgba(124,58,237,0.15)",
                    }
                  : {
                      background: "transparent",
                      border: "1px solid transparent",
                      color: "#64748B",
                    }
              }
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.color = "#CBD5E1";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.borderColor = "transparent";
                  e.currentTarget.style.color = "#64748B";
                }
              }}
            >
              <Icon className="h-[18px] w-[18px] transition-all duration-200" strokeWidth={2} />

              {/* Active dot */}
              {isActive && (
                <span
                  className="absolute -right-1 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full hidden md:block"
                  style={{ background: "linear-gradient(180deg, #7C3AED, #60A5FA)" }}
                />
              )}

              {/* Tooltip */}
              <span
                className="pointer-events-none absolute left-[56px] whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-semibold opacity-0 transition-all duration-200 hidden md:group-hover:opacity-100"
                style={{
                  background: "rgba(14,21,37,0.96)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  color: "#F1F5F9",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.40)",
                  backdropFilter: "blur(12px)",
                  zIndex: 50,
                }}
              >
                {label}
              </span>
            </Link>
          );
        })}

        {/* Notifications */}
        {(() => {
          const isActive = pathname === "/chat/notifications";
          return (
            <Link
              href="/chat/notifications"
              className="group relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200"
              style={
                isActive
                  ? {
                      background: "rgba(124,58,237,0.18)",
                      border: "1px solid rgba(124,58,237,0.35)",
                      color: "#A78BFA",
                      boxShadow: "0 0 16px rgba(124,58,237,0.15)",
                    }
                  : {
                      background: "transparent",
                      border: "1px solid transparent",
                      color: totalUnread > 0 ? "#FB7185" : "#64748B",
                    }
              }
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.color = "#CBD5E1";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.borderColor = "transparent";
                  e.currentTarget.style.color = totalUnread > 0 ? "#FB7185" : "#64748B";
                }
              }}
            >
              <Bell className="h-[18px] w-[18px]" strokeWidth={2} />

              {totalUnread > 0 && (
                <span
                  className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[9px] font-extrabold text-white"
                  style={{
                    background: "#FB7185",
                    border: "2px solid #060912",
                    boxShadow: "0 2px 8px rgba(251,113,133,0.40)",
                  }}
                >
                  {totalUnread > 99 ? "99+" : totalUnread}
                </span>
              )}

              {isActive && (
                <span
                  className="absolute -right-1 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full hidden md:block"
                  style={{ background: "linear-gradient(180deg, #7C3AED, #60A5FA)" }}
                />
              )}

              <span
                className="pointer-events-none absolute left-[56px] whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-semibold opacity-0 transition-all duration-200 hidden md:group-hover:opacity-100"
                style={{
                  background: "rgba(14,21,37,0.96)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  color: "#F1F5F9",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.40)",
                  backdropFilter: "blur(12px)",
                  zIndex: 50,
                }}
              >
                Notifications
              </span>
            </Link>
          );
        })()}

        {/* User Profile Avatar in Mobile Bottom Bar */}
        <Link
          href="/chat/profile"
          className="group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-200 hover:scale-105"
          style={{
            background: "linear-gradient(135deg, #7C3AED, #2563EB)",
            border: "2px solid rgba(255,255,255,0.10)",
            overflow: "hidden",
          }}
        >
          {user?.avatar ? (
            <img
              src={`${process.env.NEXT_PUBLIC_SOCKET_URL}${user.avatar}`}
              alt="avatar"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-xs font-bold text-white select-none">
              {user?.username?.[0]?.toUpperCase()}
            </span>
          )}

          {/* Online dot */}
          <span
            className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full pulse-online"
            style={{
              background: isOnline ? "#34D399" : "#475569",
              border: "2px solid #060912",
            }}
          />

          {/* Tooltip */}
          <span
            className="pointer-events-none absolute left-[50px] whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-semibold opacity-0 transition-all duration-200 hidden md:group-hover:opacity-100"
            style={{
              background: "rgba(14,21,37,0.96)",
              border: "1px solid rgba(255,255,255,0.10)",
              color: "#F1F5F9",
              boxShadow: "0 8px 24px rgba(0,0,0,0.40)",
              backdropFilter: "blur(12px)",
              zIndex: 50,
            }}
          >
            @{user?.username}
          </span>
        </Link>

        {/* Sign out */}
        <button
          onClick={logout}
          className="group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200 active:scale-95 cursor-pointer"
          style={{
            background: "transparent",
            border: "1px solid transparent",
            color: "#64748B",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(251,113,133,0.10)";
            e.currentTarget.style.borderColor = "rgba(251,113,133,0.20)";
            e.currentTarget.style.color = "#FB7185";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = "transparent";
            e.currentTarget.style.color = "#64748B";
          }}
        >
          <LogOut className="h-[17px] w-[17px] transition-colors duration-200" strokeWidth={2} />

          <span
            className="pointer-events-none absolute left-[56px] whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-semibold opacity-0 transition-all duration-200 hidden md:group-hover:opacity-100"
            style={{
              background: "rgba(14,21,37,0.96)",
              border: "1px solid rgba(251,113,133,0.20)",
              color: "#FB7185",
              boxShadow: "0 8px 24px rgba(0,0,0,0.40)",
              backdropFilter: "blur(12px)",
              zIndex: 50,
            }}
          >
            Sign out
          </span>
        </button>
      </div>

      <div className="hidden md:block flex-1" />

    </aside>
  );
}
}
