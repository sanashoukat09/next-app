"use client";
import { useEffect, useState, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import { useSocketStore } from "@/store/socketStore";
import { useChatStore } from "@/store/chatStore";
import Sidebar from "@/components/layout/Sidebar";
import api from "@/lib/axios";
import { Send, Search, MessageSquare, CheckCheck, X, ArrowLeft } from "lucide-react";
import { format } from "date-fns";

export default function DMsPage() {
  const { user } = useAuthStore();
  const { socket, onlineUsers } = useSocketStore();
  const { dmMessages, addDM, fetchDMs } = useChatStore();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const bottomRef = useRef();

  const currentMessages = selectedUser ? (dmMessages[selectedUser._id] || []) : [];

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get("/auth/users");
        setUsers(data.users.filter((u) => u._id !== user?.id));
      } catch (err) {
        console.error(err);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("dm:new", (message) => {
      const otherId =
        message.sender._id === user?.id
          ? message.receiver._id
          : message.sender._id;
      addDM(otherId, message);
    });
    return () => socket.off("dm:new");
  }, [socket]);

  useEffect(() => {
    if (selectedUser) fetchDMs(selectedUser._id);
  }, [selectedUser]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages]);

  const handleSend = () => {
    if (!message.trim() || !selectedUser) return;
    socket?.emit("dm:send", {
      receiverId: selectedUser._id,
      content: message.trim(),
    });
    setMessage("");
  };

  const filtered = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="h-screen w-full flex flex-col md:flex-row gap-3 p-3 pb-20 md:p-4 lg:gap-4 lg:p-5 overflow-hidden"
      style={{
        background: "#060912",
        backgroundImage: `
          radial-gradient(ellipse 60% 50% at 80% 10%, rgba(124,58,237,0.10) 0%, transparent 60%),
          radial-gradient(ellipse 40% 50% at 10% 80%, rgba(34,211,238,0.06) 0%, transparent 60%)
        `,
      }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Users List Panel */}
      <div
        className={`w-full md:w-[250px] flex flex-col shrink-0 h-full ${selectedUser ? "hidden md:flex" : "flex"}`}
        style={{
          background: "rgba(14, 21, 37, 0.82)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "22px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.50)",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          className="px-4 pt-5 pb-4 shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
            Direct Messages
          </h2>

          {/* Search */}
          <div
            className="flex items-center gap-2 rounded-xl px-3 py-2 transition-all duration-200"
            style={{
              background: "rgba(6,9,18,0.60)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" strokeWidth={2} />
            <input
              type="text"
              placeholder="Search people…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
            />
            {search && (
              <button onClick={() => setSearch("")} className="shrink-0 cursor-pointer">
                <X className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300 transition" />
              </button>
            )}
          </div>
        </div>

        {/* Users */}
        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
          {filtered.length === 0 ? (
            <p className="text-slate-600 text-xs text-center mt-8 font-semibold px-4">
              No users found
            </p>
          ) : (
            filtered.map((u, i) => {
              const isSelected = selectedUser?._id === u._id;
              const userOnline = onlineUsers.includes(u._id);
              return (
                <button
                  key={u._id}
                  onClick={() => setSelectedUser(u)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-all duration-200 relative cursor-pointer animate-fadeIn"
                  style={{
                    animationDelay: `${i * 30}ms`,
                    background: isSelected ? "rgba(124,58,237,0.14)" : "transparent",
                    border: isSelected ? "1px solid rgba(124,58,237,0.28)" : "1px solid transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.borderColor = "transparent";
                    }
                  }}
                >
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: "linear-gradient(135deg, #7C3AED, #2563EB)" }}
                    >
                      {u.username[0].toUpperCase()}
                    </div>
                    <div
                      className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ${userOnline ? "pulse-online" : ""}`}
                      style={{
                        background: userOnline ? "#34D399" : "#475569",
                        border: "2px solid #060912",
                      }}
                    />
                  </div>

                  {/* Info */}
                  <div className="text-left min-w-0 flex-1">
                    <p
                      className="text-[13px] font-semibold truncate transition-colors"
                      style={{ color: isSelected ? "#F1F5F9" : "#94A3B8" }}
                    >
                      {u.username}
                    </p>
                    <p
                      className="text-[10px] font-medium mt-0.5"
                      style={{ color: userOnline ? "#34D399" : "#475569" }}
                    >
                      {userOnline ? "Online" : "Offline"}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* DM Chat Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 h-full ${selectedUser ? "flex" : "hidden md:flex"}`}
        style={{
          background: "rgba(14, 21, 37, 0.78)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "22px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
          overflow: "hidden",
        }}
      >
        {selectedUser ? (
          <>
            {/* Header */}
            <div
              className="flex items-center gap-2 md:gap-3 px-4 md:px-6 shrink-0"
              style={{ height: 60, borderBottom: "1px solid rgba(255,255,255,0.07)" }}
            >
              {/* Mobile Back Button */}
              <button
                onClick={() => setSelectedUser(null)}
                className="flex md:hidden items-center justify-center w-8 h-8 rounded-xl bg-white/5 border border-white/8 text-slate-300 hover:text-white cursor-pointer mr-1 shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="relative">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ background: "linear-gradient(135deg, #7C3AED, #2563EB)" }}
                >
                  {selectedUser.username[0].toUpperCase()}
                </div>
                <div
                  className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ${onlineUsers.includes(selectedUser._id) ? "pulse-online" : ""}`}
                  style={{
                    background: onlineUsers.includes(selectedUser._id) ? "#34D399" : "#475569",
                    border: "2px solid #060912",
                  }}
                />
              </div>
              <div>
                <h2 className="text-white font-bold text-sm leading-tight">{selectedUser.username}</h2>
                <p
                  className="text-[11px] font-medium"
                  style={{ color: onlineUsers.includes(selectedUser._id) ? "#34D399" : "#64748B" }}
                >
                  {onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto py-4 px-5 space-y-1.5">
              {currentMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 select-none">
                  <div
                    className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <CheckCheck className="w-8 h-8 text-emerald-400 opacity-40" strokeWidth={2} />
                  </div>
                  <p className="font-bold text-white text-sm">No messages yet</p>
                  <p className="text-xs mt-1 text-slate-500">Send a message to say hello 👋</p>
                </div>
              ) : (
                currentMessages.map((msg, i) => {
                  const isOwn = msg.sender._id === user?.id || msg.sender.id === user?.id;
                  return (
                    <div
                      key={msg._id}
                      className={`flex items-end gap-2.5 animate-fadeIn ${isOwn ? "flex-row-reverse" : ""}`}
                      style={{ animationDelay: `${Math.min(i * 15, 300)}ms` }}
                    >
                      {/* Avatar */}
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0 mb-0.5"
                        style={
                          isOwn
                            ? { background: "linear-gradient(135deg, #7C3AED, #2563EB)" }
                            : { background: "linear-gradient(135deg, #475569, #334155)" }
                        }
                      >
                        {msg.sender?.username?.[0]?.toUpperCase()}
                      </div>

                      {/* Bubble */}
                      <div
                        className="max-w-[68%] rounded-2xl px-4 py-2.5 shadow-md"
                        style={
                          isOwn
                            ? {
                                background: "linear-gradient(135deg, #7C3AED, #2563EB)",
                                color: "#fff",
                                borderBottomRightRadius: 6,
                                boxShadow: "0 4px 18px rgba(124,58,237,0.25)",
                              }
                            : {
                                background: "rgba(26, 34, 53, 0.90)",
                                border: "1px solid rgba(255,255,255,0.07)",
                                color: "#E2E8F0",
                                borderBottomLeftRadius: 6,
                              }
                        }
                      >
                        <p className="text-[13.5px] leading-relaxed break-words">{msg.content}</p>
                        <p
                          className="text-[9px] font-medium mt-1 text-right"
                          style={{ color: isOwn ? "rgba(255,255,255,0.60)" : "#64748B" }}
                        >
                          {format(new Date(msg.createdAt), "HH:mm")}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div
              className="px-5 pb-5 pt-3 shrink-0"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div
                className="flex items-center gap-3 rounded-2xl px-4 py-2.5 transition-all duration-200"
                style={{
                  background: "rgba(6,9,18,0.65)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder={`Message ${selectedUser.username}…`}
                  className="flex-1 bg-transparent text-white text-sm placeholder-slate-600 focus:outline-none py-1"
                  style={{ caretColor: "#22D3EE" }}
                />
                <button
                  onClick={handleSend}
                  disabled={!message.trim()}
                  className="h-8 w-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0"
                  style={
                    message.trim()
                      ? {
                          background: "linear-gradient(135deg, #7C3AED, #2563EB)",
                          boxShadow: "0 4px 14px rgba(124,58,237,0.35)",
                        }
                      : {
                          background: "rgba(255,255,255,0.06)",
                          cursor: "not-allowed",
                          opacity: 0.45,
                        }
                  }
                >
                  <Send
                    className="w-3.5 h-3.5"
                    strokeWidth={2}
                    style={{ color: message.trim() ? "#fff" : "#64748B" }}
                  />
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Welcome */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 select-none">
            <div
              className="w-20 h-20 rounded-[24px] flex items-center justify-center mb-6"
              style={{
                background: "rgba(124,58,237,0.10)",
                border: "1px solid rgba(124,58,237,0.20)",
                boxShadow: "0 0 40px rgba(124,58,237,0.08)",
              }}
            >
              <MessageSquare className="w-9 h-9 text-violet-400 opacity-60" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-bold text-white">Your Direct Messages</h3>
            <p className="text-sm mt-2.5 text-slate-400 max-w-xs leading-relaxed">
              Select a person from the list to start a private conversation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
