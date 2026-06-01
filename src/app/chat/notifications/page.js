"use client";
import { useChatStore } from "@/store/chatStore";
import Sidebar from "@/components/layout/Sidebar";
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
    <div className="flex h-screen bg-[#f0f2f5] text-[#1a1e2c] overflow-hidden font-sans">
      <Sidebar />

      <div className="flex-1 overflow-y-auto bg-white">
        <div className="max-w-2xl mx-auto px-8 py-12">

          {/* Header */}
          <div className="flex items-center justify-between mb-10 animate-fadeIn">
            <div>
              <h1 className="text-2xl font-bold text-[#1a1e2c]">Notifications</h1>
              <p className="text-[#5a6275] mt-1 text-sm font-medium">
                {totalUnread > 0
                  ? `You have ${totalUnread} unread message${totalUnread !== 1 ? "s" : ""}`
                  : "You're all caught up"}
              </p>
            </div>
            {totalUnread > 0 && (
              <div className="bg-[#ef4444]/10 border border-[#ef4444]/20 rounded-xl px-4 py-2 flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#ef4444]" strokeWidth={2} />
                <span className="text-[#ef4444] font-bold text-xs">{totalUnread} unread</span>
              </div>
            )}
          </div>

          {/* Unread Rooms */}
          {unreadRooms.length > 0 ? (
            <div className="space-y-3 animate-fadeIn">
              <p className="text-[10px] text-[#8a94a8] font-bold uppercase tracking-widest mb-4">
                Channels with unread messages
              </p>
              {unreadRooms.map((room) => (
                <button
                  key={room._id}
                  onClick={() => handleRoomClick(room)}
                  className="w-full bg-white border border-[#e4e8f0] hover:border-[#1b63d4]/30 rounded-2xl p-5 flex items-center gap-5 transition-all duration-200 group text-left shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
                >
                  <div className="w-12 h-12 bg-[#eef3fd] rounded-xl flex items-center justify-center shrink-0 border border-[#dde8fa] group-hover:bg-[#1b63d4] group-hover:border-[#1b63d4] transition duration-200">
                    <Hash className="w-5 h-5 text-[#1b63d4] group-hover:text-white transition" strokeWidth={2.5} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#1a1e2c] font-bold text-sm">{room.name}</p>
                    {room.description ? (
                      <p className="text-[#5a6275] text-xs font-medium truncate mt-0.5">{room.description}</p>
                    ) : (
                      <p className="text-[#8a94a8] text-xs mt-0.5">Click to view messages</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="bg-[#ef4444] text-white text-xs font-bold rounded-full min-w-6 h-6 flex items-center justify-center px-2 shadow-sm">
                      {unreadCounts[room._id]}
                    </span>
                    <span className="text-[9px] font-bold text-[#8a94a8] group-hover:text-[#1b63d4] transition uppercase tracking-wider">
                      View messages
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center animate-fadeIn bg-white border border-[#e4e8f0] rounded-2xl p-8 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
              <div className="w-16 h-16 bg-[#f7f8fa] border border-[#e4e8f0] rounded-2xl flex items-center justify-center mb-6">
                <CheckCheck className="w-9 h-9 text-[#22c98a]/80" strokeWidth={2} />
              </div>
              <p className="text-[#1a1e2c] font-bold text-base">All caught up!</p>
              <p className="text-[#5a6275] text-sm mt-2 max-w-xs leading-relaxed">No new messages or mentions.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
