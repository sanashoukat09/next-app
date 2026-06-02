"use client";
import { useChatStore } from "@/store/chatStore";
import Sidebar from "@/components/layout/Sidebar";
import RoomsList from "@/components/rooms/RoomsList";
import { Bell, Hash, CheckCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSocketStore } from "@/store/socketStore";

export default function NotificationsPage() {
  const { rooms, unreadCounts, setActiveRoom, fetchMessages } = useChatStore();
  const { socket } = useSocketStore();
  const router = useRouter();

  const unreadRooms = rooms.filter((r) => unreadCounts[r._id] > 0);
  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  const handleRoomClick = (room) => {
    setActiveRoom(room);
    socket?.emit("room:join", room._id);
    socket?.emit("notification:read", { roomId: room._id });
    fetchMessages(room._id);
    router.push("/chat");
  };

  return (
    <div
      className="h-screen w-full flex flex-col md:flex-row gap-3 p-3 pb-20 md:p-4 lg:gap-4 lg:p-5 overflow-hidden"
      style={{
        background: "#060912",
        backgroundImage: `
          radial-gradient(ellipse 60% 50% at 80% 10%, rgba(124,58,237,0.10) 0%, transparent 60%),
          radial-gradient(ellipse 40% 50% at 15% 80%, rgba(34,211,238,0.06) 0%, transparent 60%)
        `,
      }}
    >
      <Sidebar />
      <div className="hidden md:block w-[260px] shrink-0 h-full">
        <RoomsList />
      </div>

      {/* Main Content Workspace */}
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
          className="flex items-center justify-between px-6 shrink-0"
          style={{ height: 60, borderBottom: "1px solid rgba(255,255,255,0.07)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{
                background: "rgba(251,113,133,0.10)",
                border: "1px solid rgba(251,113,133,0.20)",
              }}
            >
              <Bell className="w-4 h-4 text-rose-400" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-white font-bold text-sm leading-tight">Notifications</h2>
              <p className="text-slate-500 text-[11px] mt-0.5">
                {totalUnread > 0
                  ? `You have ${totalUnread} unread message${totalUnread !== 1 ? "s" : ""}`
                  : "You're all caught up"}
              </p>
            </div>
          </div>
          
          {totalUnread > 0 && (
            <div
              className="rounded-xl px-3 py-1.5 flex items-center gap-2 select-none animate-pulse"
              style={{
                background: "rgba(251,113,133,0.08)",
                border: "1px solid rgba(251,113,133,0.20)",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              <span className="text-rose-400 font-bold text-[10px] uppercase tracking-wider">{totalUnread} unread</span>
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="w-full max-w-2xl mx-auto">
            {unreadRooms.length > 0 ? (
              <div className="space-y-3.5 animate-fadeInUp">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-4">
                  Channels with unread messages
                </p>
                {unreadRooms.map((room, i) => (
                  <button
                    key={room._id}
                    onClick={() => handleRoomClick(room)}
                    className="w-full rounded-2xl p-5 flex items-center gap-5 transition-all duration-200 group text-left border cursor-pointer animate-fadeIn"
                    style={{
                      animationDelay: `${i * 45}ms`,
                      background: "rgba(26,34,53,0.60)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "rgba(124,58,237,0.28)";
                      e.currentTarget.style.background = "rgba(26,34,53,0.80)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
                      e.currentTarget.style.background = "rgba(26,34,53,0.60)";
                    }}
                  >
                    {/* Channel Avatar */}
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-200"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        borderColor: "rgba(255,255,255,0.08)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "linear-gradient(135deg, #7C3AED, #2563EB)";
                        e.currentTarget.style.borderColor = "transparent";
                      }}
                    >
                      <Hash className="w-4 h-4 text-cyan-400 group-hover:text-white transition" strokeWidth={2.5} />
                    </div>

                    {/* Room Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-bold text-sm leading-snug group-hover:text-cyan-300 transition-colors">
                        {room.name}
                      </p>
                      {room.description ? (
                        <p className="text-slate-400 text-xs mt-0.5 truncate">{room.description}</p>
                      ) : (
                        <p className="text-slate-500 text-xs mt-0.5">Click to view messages</p>
                      )}
                    </div>

                    {/* Unread & Action */}
                    <div className="flex flex-col items-end gap-2.5 shrink-0 pl-4">
                      <span
                        className="text-white text-xs font-bold rounded-full min-w-6 h-6 flex items-center justify-center px-2 select-none"
                        style={{
                          background: "#FB7185",
                          boxShadow: "0 2px 8px rgba(251,113,133,0.35)",
                        }}
                      >
                        {unreadCounts[room._id]}
                      </span>
                      <span className="text-[9px] font-extrabold text-slate-500 group-hover:text-cyan-400 transition uppercase tracking-wider">
                        View messages
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              /* Catch Up Empty State */
              <div
                className="flex flex-col items-center justify-center py-20 px-8 text-center animate-fadeIn rounded-[24px]"
                style={{
                  background: "rgba(26, 34, 53, 0.40)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div
                  className="w-16 h-16 rounded-[22px] flex items-center justify-center mb-6"
                  style={{
                    background: "rgba(52,211,153,0.08)",
                    border: "1px solid rgba(52,211,153,0.20)",
                  }}
                >
                  <CheckCheck className="w-8 h-8 text-emerald-400" strokeWidth={2.5} />
                </div>
                <h3 className="text-white font-bold text-base">All caught up!</h3>
                <p className="text-slate-500 text-sm mt-2 max-w-xs leading-relaxed">
                  No unread messages or active mentions in any of your channels.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

