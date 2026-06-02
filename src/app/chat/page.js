"use client";
import { useEffect, useRef, useState } from "react";
import { useChatStore } from "@/store/chatStore";
import { useSocketStore } from "@/store/socketStore";
import { useAuthStore } from "@/store/authStore";
import Sidebar from "@/components/layout/Sidebar";
import RoomsList from "@/components/rooms/RoomsList";
import MessageBubble from "@/components/chat/MessageBubble";
import MessageInput from "@/components/chat/MessageInput";
import {
  Hash, Lock, Users, MessageSquare, Bell, X, CheckCircle,
  Clock, WifiOff, Trash2, Sparkles, ArrowLeft,
} from "lucide-react";
import toast from "react-hot-toast";

export default function ChatPage() {
  const {
    messages, fetchMessages, addMessage, updateMessage, deleteMessage,
    setTyping, typingUsers, unreadCounts, rooms, setActiveRoom,
  } = useChatStore();
  const { socket, onlineUsers, isConnected } = useSocketStore();
  const { user } = useAuthStore();
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const bottomRef = useRef();

  const roomMessages = selectedRoom ? (messages[selectedRoom._id] || []) : [];
  const typing = selectedRoom ? (typingUsers[selectedRoom._id] || []) : [];
  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!socket) return;

    socket.on("message:new", (message) => {
      addMessage(message.room, message);
      const targetRoom = rooms.find((r) => r._id === message.room);
      if (targetRoom && message.sender?._id !== user?.id) {
        const text = message.content?.substring(0, 30) || "sent a file";
        setNotifications((prev) => [
          {
            id: Date.now(),
            text: `New message in #${targetRoom.name}: "${text}${message.content?.length > 30 ? "…" : ""}"`,
            type: "message",
            time: "Just now",
            read: false,
            roomId: message.room,
          },
          ...prev,
        ]);
      }
    });

    socket.on("message:edited", ({ messageId, content, isEdited }) => {
      if (selectedRoom) updateMessage(selectedRoom._id, messageId, { content, isEdited });
    });

    socket.on("message:deleted", ({ messageId }) => {
      if (selectedRoom) deleteMessage(selectedRoom._id, messageId);
    });

    socket.on("message:reactionUpdated", ({ messageId, reactions }) => {
      if (selectedRoom) updateMessage(selectedRoom._id, messageId, { reactions });
    });

    socket.on("typing:start", (data) => {
      if (selectedRoom) setTyping(selectedRoom._id, data, true);
    });

    socket.on("typing:stop", (data) => {
      if (selectedRoom) setTyping(selectedRoom._id, data, false);
    });

    socket.on("messages:read", ({ roomId, userId }) => {
      if (userId === user?.id) {
        const state = useChatStore.getState();
        useChatStore.setState({ unreadCounts: { ...state.unreadCounts, [roomId]: 0 } });
      }
    });

    return () => {
      socket.off("message:new");
      socket.off("message:edited");
      socket.off("message:deleted");
      socket.off("message:reactionUpdated");
      socket.off("typing:start");
      socket.off("typing:stop");
      socket.off("messages:read");
    };
  }, [socket, selectedRoom, rooms]);

  useEffect(() => {
    if (selectedRoom) {
      fetchMessages(selectedRoom._id);
      setNotifications((prev) =>
        prev.map((n) => (n.roomId === selectedRoom._id ? { ...n, read: true } : n))
      );
    }
  }, [selectedRoom]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [roomMessages]);

  const handleNotificationClick = (notif) => {
    if (notif.roomId) {
      const room = rooms.find((r) => r._id === notif.roomId);
      if (room) {
        setActiveRoom(room);
        socket?.emit("room:join", room._id);
        setSelectedRoom(room);
        setShowNotifications(false);
      }
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
  };

  const handleClearAll = () => {
    setNotifications([]);
    toast.success("Notifications cleared");
  };

  return (
    <main
      className="h-screen w-full flex flex-col md:flex-row gap-3 p-3 pb-20 md:p-4 lg:gap-4 lg:p-5 overflow-hidden relative"
      style={{
        background: "#060912",
        backgroundImage: `
          radial-gradient(ellipse 70% 50% at 70% 0%, rgba(124,58,237,0.12) 0%, transparent 60%),
          radial-gradient(ellipse 50% 60% at 10% 90%, rgba(34,211,238,0.07) 0%, transparent 60%)
        `,
      }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Rooms Column wrapper */}
      <div className={`w-full md:w-[260px] shrink-0 h-full ${selectedRoom ? "hidden md:block" : "block"}`}>
        <RoomsList onRoomSelect={setSelectedRoom} activeRoomId={selectedRoom?._id} />
      </div>

      {/* Main Chat Workspace */}
      <div
        className={`flex-1 flex flex-col min-w-0 h-full relative overflow-hidden ${selectedRoom ? "flex" : "hidden md:flex"}`}
        style={{
          background: "rgba(14, 21, 37, 0.78)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "22px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
        }}
      >

        {/* Reconnecting Banner */}
        {!isConnected && (
          <div
            className="flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold animate-fadeIn shrink-0 select-none"
            style={{
              background: "rgba(251,113,133,0.10)",
              borderBottom: "1px solid rgba(251,113,133,0.20)",
              color: "#FBBF24",
            }}
          >
            <WifiOff className="w-3.5 h-3.5 animate-pulse" />
            Connection lost — reconnecting…
          </div>
        )}

        {selectedRoom ? (
          <>
            {/* Room Header */}
            <div
              className="h-15 flex items-center justify-between px-4 md:px-6 shrink-0"
              style={{
                height: 60,
                borderBottom: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div className="flex items-center gap-2 md:gap-3 min-w-0">
                {/* Mobile Back Button */}
                <button
                  onClick={() => setSelectedRoom(null)}
                  className="flex md:hidden items-center justify-center w-8 h-8 rounded-xl bg-white/5 border border-white/8 text-slate-300 hover:text-white cursor-pointer mr-1 shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  {selectedRoom.isPrivate ? (
                    <Lock className="w-3.5 h-3.5 text-amber-400" strokeWidth={2} />
                  ) : (
                    <Hash className="w-3.5 h-3.5 text-cyan-400" strokeWidth={2} />
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="text-white font-bold text-sm leading-tight truncate">
                    {selectedRoom.name}
                  </h2>
                  {selectedRoom.description && (
                    <p className="text-slate-500 text-[10px] mt-0.5 truncate max-w-md">
                      {selectedRoom.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Online count */}
                <div
                  className="flex items-center gap-1.5 rounded-full px-3 py-1.5 select-none"
                  style={{
                    background: "rgba(52,211,153,0.08)",
                    border: "1px solid rgba(52,211,153,0.20)",
                  }}
                >
                  <div
                    className="w-1.5 h-1.5 bg-emerald-400 rounded-full pulse-online"
                  />
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide">
                    {selectedRoom.members?.filter((m) =>
                      onlineUsers.includes(m._id || m)
                    ).length || 0}{" "}
                    online
                  </span>
                </div>

                {/* Member count */}
                <div
                  className="flex items-center gap-1 rounded-xl px-2.5 py-1.5"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  <Users className="w-3 h-3 text-cyan-400" />
                  <span className="text-[10px] font-bold text-slate-300">
                    {selectedRoom.members?.length}
                  </span>
                </div>

                {/* Notifications toggle */}
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 relative cursor-pointer"
                  style={
                    showNotifications
                      ? {
                          background: "rgba(34,211,238,0.12)",
                          border: "1px solid rgba(34,211,238,0.30)",
                          color: "#22D3EE",
                        }
                      : {
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.07)",
                          color: "#64748B",
                        }
                  }
                >
                  <Bell className="w-3.5 h-3.5" strokeWidth={2} />
                  {unreadNotificationsCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full"
                      style={{ background: "#FB7185", border: "2px solid #060912" }}
                    />
                  )}
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto py-3">
              {roomMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 select-none">
                  <div
                    className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <Sparkles className="w-7 h-7 text-violet-400 opacity-60" strokeWidth={1.5} />
                  </div>
                  <p className="font-bold text-white text-sm">Welcome to #{selectedRoom.name}</p>
                  <p className="text-xs mt-1 text-slate-500">This is the beginning of this channel. Say hello 👋</p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  {roomMessages.map((msg) => (
                    <div key={msg._id} className="animate-fadeIn">
                      <MessageBubble message={msg} roomId={selectedRoom._id} />
                    </div>
                  ))}
                </div>
              )}

              {/* Typing */}
              {typing.length > 0 && (
                <div className="flex items-center gap-3 px-5 py-2 animate-fadeIn">
                  <div
                    className="flex items-center gap-2.5 rounded-2xl px-4 py-2.5"
                    style={{
                      background: "rgba(26,34,53,0.90)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="typing-dot" style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                    <span className="text-[11px] text-slate-300 font-medium select-none">
                      {typing.map((t) => t.username).join(", ")} is typing…
                    </span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <MessageInput roomId={selectedRoom._id} placeholder={`Message #${selectedRoom.name}`} />
          </>
        ) : (
          /* Welcome State */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 select-none">
            <div
              className="w-20 h-20 rounded-[24px] flex items-center justify-center mb-6"
              style={{
                background: "rgba(124,58,237,0.10)",
                border: "1px solid rgba(124,58,237,0.20)",
                boxShadow: "0 0 40px rgba(124,58,237,0.10)",
              }}
            >
              <MessageSquare className="w-9 h-9 text-violet-400 opacity-70" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-bold text-white">Welcome to NexChat</h3>
            <p className="text-sm mt-2.5 text-slate-400 max-w-xs leading-relaxed">
              Select a channel on the left to start messaging, or open a direct message.
            </p>
          </div>
        )}

        {/* Floating Notifications Panel */}
        {showNotifications && (
          <div
            className="absolute right-4 top-[68px] bottom-4 w-[340px] flex flex-col z-30 animate-slideInRight"
            style={{
              background: "rgba(6,9,18,0.97)",
              border: "1px solid rgba(255,255,255,0.10)",
              borderRadius: 20,
              boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
              backdropFilter: "blur(20px)",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-5 py-4 shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-rose-400" strokeWidth={2} />
                <h3 className="text-xs font-bold uppercase tracking-widest text-white">Notifications</h3>
              </div>
              <div className="flex items-center gap-3">
                {notifications.length > 0 && (
                  <button
                    onClick={handleClearAll}
                    className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-400 hover:text-rose-300 transition cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                )}
                <button
                  onClick={() => setShowNotifications(false)}
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/8 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center select-none">
                  <CheckCircle
                    className="w-12 h-12 text-emerald-400 opacity-50 mb-4 animate-fadeIn"
                    strokeWidth={1.5}
                  />
                  <p className="text-xs font-bold text-white">All caught up!</p>
                  <p className="text-[10px] text-slate-500 mt-1 max-w-[180px] leading-relaxed">
                    No new messages or mentions
                  </p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <button
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className="w-full flex gap-3 text-left rounded-xl p-3.5 transition-all duration-200 cursor-pointer animate-fadeIn"
                    style={{
                      background: notif.read ? "rgba(255,255,255,0.02)" : "rgba(124,58,237,0.06)",
                      border: `1px solid ${notif.read ? "rgba(255,255,255,0.05)" : "rgba(124,58,237,0.18)"}`,
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = notif.read ? "rgba(255,255,255,0.02)" : "rgba(124,58,237,0.06)";
                    }}
                  >
                    <div className="mt-1 shrink-0">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: notif.read ? "#475569" : "#22D3EE" }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: notif.read ? "#94A3B8" : "#F1F5F9", fontWeight: notif.read ? 400 : 600 }}
                      >
                        {notif.text}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <Clock className="w-2.5 h-2.5 text-cyan-500" strokeWidth={2} />
                        <span className="text-[9px] font-medium text-slate-500 uppercase tracking-wider">
                          {notif.time}
                        </span>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
