"use client";
import { useEffect, useRef, useState } from "react";
import { useChatStore } from "@/store/chatStore";
import { useSocketStore } from "@/store/socketStore";
import { useAuthStore } from "@/store/authStore";
import Sidebar from "@/components/layout/Sidebar";
import RoomsList from "@/components/rooms/RoomsList";
import MessageBubble from "@/components/chat/MessageBubble";
import MessageInput from "@/components/chat/MessageInput";
import { Hash, Lock, Users, MessageSquare, Bell, X, CheckCircle, Clock, WifiOff, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function ChatPage() {
  const { messages, fetchMessages, addMessage, updateMessage, deleteMessage, setTyping, typingUsers, unreadCounts, rooms, setActiveRoom } = useChatStore();
  const { socket, onlineUsers, isConnected } = useSocketStore();
  const { user } = useAuthStore();
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const bottomRef = useRef();

  const roomMessages = selectedRoom ? (messages[selectedRoom._id] || []) : [];
  const typing = selectedRoom ? (typingUsers[selectedRoom._id] || []) : [];
  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (!socket) return;

    socket.on("message:new", (message) => {
      addMessage(message.room, message);
      const targetRoom = rooms.find(r => r._id === message.room);
      if (targetRoom && message.sender?._id !== user?.id) {
        const text = message.content?.substring(0, 30) || "sent a file";
        setNotifications(prev => [{
          id: Date.now(),
          text: `New message in #${targetRoom.name}: "${text}${message.content?.length > 30 ? "..." : ""}"`,
          type: "message",
          time: "Just now",
          read: false,
          roomId: message.room
        }, ...prev]);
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
        useChatStore.setState({
          unreadCounts: { ...state.unreadCounts, [roomId]: 0 },
        });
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
      setNotifications(prev =>
        prev.map(n => n.roomId === selectedRoom._id ? { ...n, read: true } : n)
      );
    }
  }, [selectedRoom]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [roomMessages]);

  const handleNotificationClick = (notif) => {
    if (notif.roomId) {
      const room = rooms.find(r => r._id === notif.roomId);
      if (room) {
        setActiveRoom(room);
        socket?.emit("room:join", room._id);
        setSelectedRoom(room);
        setShowNotifications(false);
      }
    }
    setNotifications(prev =>
      prev.map(n => n.id === notif.id ? { ...n, read: true } : n)
    );
  };

  const handleClearAll = () => {
    setNotifications([]);
    toast.success("Notifications cleared");
  };

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  return (
    <main className="h-screen w-full bg-[#070B18] text-white p-5 lg:p-6 flex gap-5 lg:gap-6 overflow-hidden relative font-sans bg-[radial-gradient(circle_at_top_right,rgba(124,58,237,0.12),transparent_35%)]">
      
      {/* Standalone dock */}
      <Sidebar />
      
      {/* Standalone channels column */}
      <RoomsList onRoomSelect={setSelectedRoom} activeRoomId={selectedRoom?._id} />

      {/* Standalone main chat workspace */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#111827]/72 backdrop-blur-xl border border-white/10 rounded-[28px] h-full shadow-2xl overflow-hidden relative">
        
        {/* Reconnecting banner */}
        {!isConnected && (
          <div className="bg-amber-500/20 border-b border-amber-500/30 text-amber-400 text-xs font-semibold py-2.5 px-8 flex items-center justify-center gap-2 animate-fadeIn shrink-0 select-none">
            <WifiOff className="w-3.5 h-3.5 animate-pulse" />
            <span>Connection lost — reconnecting...</span>
          </div>
        )}

        {selectedRoom ? (
          <>
            {/* Room Header */}
            <div className="h-16 border-b border-white/10 flex items-center justify-between px-8 bg-transparent shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-9 h-9 bg-slate-950 border border-white/10 rounded-xl flex items-center justify-center shrink-0">
                  {selectedRoom.isPrivate
                    ? <Lock className="w-4 h-4 text-amber-400" strokeWidth={2} />
                    : <Hash className="w-4 h-4 text-cyan-400" strokeWidth={2} />}
                </div>
                <div className="min-w-0">
                  <h2 className="text-white font-bold text-sm leading-tight truncate">{selectedRoom.name}</h2>
                  {selectedRoom.description && (
                    <p className="text-slate-400 text-[10px] mt-0.5 truncate max-w-md">{selectedRoom.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {/* 18 online count indicator badge */}
                <div className="flex items-center gap-1.5 text-xs text-white bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-full font-semibold shadow-sm shrink-0 select-none animate-fadeIn">
                  <div className="w-1.5 h-1.5 bg-[#34D399] rounded-full pulse-online" />
                  <span className="text-[10px] tracking-wide font-bold text-[#34D399] uppercase">
                    {selectedRoom.members?.filter(m => onlineUsers.includes(m._id || m)).length || 0} online
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-950/40 border border-white/5 rounded-xl px-2.5 py-1.5 font-semibold">
                  <Users className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-[10px] font-bold text-slate-300">{selectedRoom.members?.length}</span>
                </div>

                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-200 relative cursor-pointer shrink-0 ${
                    showNotifications
                      ? "bg-slate-800 border-[#22D3EE]/30 text-[#22D3EE]"
                      : "bg-slate-950/40 border-white/10 hover:border-cyan-400/30 text-slate-400 hover:text-white"
                  }`}
                >
                  <Bell className="w-4 h-4" strokeWidth={2} />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-slate-950" />
                  )}
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto py-4 bg-transparent space-y-4">
              {roomMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 select-none">
                  <div className="w-16 h-16 bg-slate-950 border border-white/10 rounded-3xl flex items-center justify-center mb-4 shadow-xl">
                    <Hash className="w-8 h-8 text-slate-400" strokeWidth={2} />
                  </div>
                  <p className="font-bold text-white text-sm">Welcome to #{selectedRoom.name}</p>
                  <p className="text-xs mt-1 text-slate-400">This is the beginning of this channel. Say hello 👋</p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {roomMessages.map((msg) => (
                    <div key={msg._id} className="animate-fadeIn">
                      <MessageBubble message={msg} roomId={selectedRoom._id} />
                    </div>
                  ))}
                </div>
              )}

              {/* Typing indicators */}
              {typing.length > 0 && (
                <div className="flex items-center gap-3 px-6 py-1 animate-fadeIn">
                  <div className="flex items-center gap-2 bg-slate-900 border border-white/5 rounded-2xl px-4 py-2.5 shadow-md">
                    <div className="flex gap-1 shrink-0">
                      {[0, 150, 300].map((delay) => (
                        <span
                          key={delay}
                          className="w-1.5 h-1.5 bg-[#34D399] rounded-full animate-bounce"
                          style={{ animationDelay: `${delay}ms` }}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-slate-300 font-semibold pl-1 select-none">
                      {typing.map((t) => t.username).join(", ")} is typing...
                    </span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input message bar */}
            <MessageInput roomId={selectedRoom._id} placeholder={`Message #${selectedRoom.name}`} />
          </>
        ) : (
          /* Welcome screen when no room is selected */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 select-none bg-transparent">
            <div className="w-20 h-20 bg-slate-950 border border-white/10 rounded-[24px] flex items-center justify-center mb-6 shadow-2xl">
              <MessageSquare className="w-9 h-9 text-[#22D3EE]/40" strokeWidth={2} />
            </div>
            <h3 className="text-xl font-bold text-white">Welcome to NexChat</h3>
            <p className="text-sm mt-2 text-slate-300 max-w-xs leading-relaxed">
              Select a channel on the left to start messaging, or open a direct message.
            </p>
          </div>
        )}

        {/* Floating Notifications Panel overlay */}
        {showNotifications && (
          <div className="absolute right-4 top-16 bottom-4 w-[360px] bg-slate-950/95 border border-white/10 rounded-[22px] flex flex-col shrink-0 z-30 animate-slideInRight shadow-2xl backdrop-blur-md">
            
            {/* Notifications Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-900/60 rounded-t-[22px]">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-rose-400" strokeWidth={2} />
                <h3 className="text-xs font-bold uppercase tracking-widest text-white">Notifications</h3>
              </div>
              <div className="flex items-center gap-3">
                {notifications.length > 0 && (
                  <button
                    onClick={handleClearAll}
                    className="text-[10px] text-rose-400 hover:text-rose-300 flex items-center gap-1 font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear all
                  </button>
                )}
                <button
                  onClick={() => setShowNotifications(false)}
                  className="w-6 h-6 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-transparent">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center select-none">
                  <CheckCircle className="w-12 h-12 text-[#34D399] opacity-60 mb-4 animate-fadeIn" strokeWidth={1.5} />
                  <p className="text-xs font-bold text-white">All caught up</p>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] leading-relaxed">No new messages or mentions.</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <button
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className="w-full bg-slate-900/40 border border-white/5 hover:border-cyan-400/30 rounded-xl p-3.5 flex gap-3 text-left transition duration-200 hover:bg-slate-900 cursor-pointer"
                  >
                    <div className="mt-1 shrink-0">
                      <div className={`w-2 h-2 rounded-full ${!notif.read ? "bg-[#22D3EE]" : "bg-slate-500"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs leading-relaxed ${!notif.read ? "text-white font-semibold" : "text-slate-300"}`}>
                        {notif.text}
                      </p>
                      <div className="flex items-center gap-1.5 text-[9px] text-slate-400 mt-1.5 font-medium uppercase tracking-wider">
                        <Clock className="w-3 h-3 text-[#22D3EE]" strokeWidth={2} />
                        <span>{notif.time}</span>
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
