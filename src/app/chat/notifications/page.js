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
    <div className="nex-app-shell">
      <Sidebar />
      <div className="hidden md:block w-[260px] shrink-0 h-full">
        <RoomsList />
      </div>

      {/* Main Content Workspace */}
      <div className="nex-workspace flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Header */}
        <div className="nex-header-bar shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-rose-500/10 border border-rose-500/20">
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
            <div className="rounded-xl px-3 py-1.5 flex items-center gap-2 select-none animate-pulse bg-rose-500/10 border border-rose-500/20">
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
                    className="w-full rounded-2xl p-5 flex items-center gap-5 transition-all duration-200 group text-left cursor-pointer animate-fadeIn bg-[#1a2235]/60 border border-white/10 hover:border-violet-500/30 hover:bg-[#1a2235]/80"
                    style={{ animationDelay: `${i * 45}ms` }}
                  >
                    {/* Channel Avatar */}
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-white/10 bg-white/5 transition-all duration-200 group-hover:bg-gradient-to-br group-hover:from-violet-600 group-hover:to-blue-600 group-hover:border-transparent">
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
                      <span className="text-white text-xs font-bold rounded-full min-w-6 h-6 flex items-center justify-center px-2 select-none bg-rose-400 shadow-[0_2px_8px_rgba(251,113,133,0.35)]">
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
              <div className="flex flex-col items-center justify-center py-20 px-8 text-center animate-fadeIn rounded-[24px] bg-[#1a2235]/40 border border-white/5">
                <div className="w-16 h-16 rounded-[22px] flex items-center justify-center mb-6 bg-emerald-500/10 border border-emerald-500/20">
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
