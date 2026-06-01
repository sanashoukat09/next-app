"use client";
import { useEffect, useState, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import { useSocketStore } from "@/store/socketStore";
import { useChatStore } from "@/store/chatStore";
import Sidebar from "@/components/layout/Sidebar";
import api from "@/lib/axios";
import { Send, Search, MessageSquare, CheckCheck, X } from "lucide-react";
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
      const otherId = message.sender._id === user?.id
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
    <div className="flex h-screen bg-[#f0f2f5] text-[#1a1e2c] overflow-hidden font-sans">
      <Sidebar />

      {/* Users List */}
      <div className="w-72 bg-white border-r border-[#e4e8f0] flex flex-col shrink-0 shadow-[2px_0_8px_rgba(0,0,0,0.04)]">
        <div className="p-5 border-b border-[#e4e8f0]">
          <h2 className="text-[#1a1e2c] font-bold text-sm tracking-wide uppercase mb-4">
            Direct Messages
          </h2>
          <div className="flex items-center bg-[#f7f8fa] border border-[#e4e8f0] rounded-lg focus-within:border-[#1b63d4]/50 focus-within:ring-2 focus-within:ring-[#1b63d4]/10 transition px-3 py-2">
            <Search className="w-3.5 h-3.5 text-[#8a94a8] shrink-0" strokeWidth={2} />
            <input
              type="text"
              placeholder="Search people..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent pl-2 pr-1 text-xs text-[#1a1e2c] placeholder-[#a8b0c0] focus:outline-none"
            />
            {search && (
              <button onClick={() => setSearch("")} className="shrink-0 ml-1">
                <X className="w-3 h-3 text-[#8a94a8] hover:text-[#1a1e2c] transition" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <p className="text-[#8a94a8] text-xs text-center mt-8 font-semibold px-4">No users found</p>
          ) : (
            filtered.map((u) => {
              const isSelected = selectedUser?._id === u._id;
              const userOnline = onlineUsers.includes(u._id);
              return (
                <button
                  key={u._id}
                  onClick={() => setSelectedUser(u)}
                  className={`w-full flex items-center gap-3 px-4 py-3 transition-all duration-150 group relative ${
                    isSelected
                      ? "bg-[#f7f8fa] border-r-0"
                      : "hover:bg-[#f7f8fa]/60"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute left-0 top-2 bottom-2 w-[3px] bg-[#1b63d4] rounded-r-full" />
                  )}
                  <div className="relative shrink-0">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1b63d4] to-[#5b4fd4] flex items-center justify-center text-white text-xs font-bold shadow-sm">
                      {u.username[0].toUpperCase()}
                    </div>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                      userOnline ? "bg-[#22c98a] pulse-online" : "bg-[#9ca3af]"
                    }`} />
                  </div>
                  <div className="text-left min-w-0 flex-1">
                    <p className={`text-sm truncate font-semibold transition duration-150 ${
                      isSelected ? "text-[#1a1e2c]" : "text-[#5a6275] group-hover:text-[#1a1e2c]"
                    }`}>
                      {u.username}
                    </p>
                    <p className="text-[10px] text-[#8a94a8] mt-0.5 font-medium">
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
      <div className="flex-1 flex flex-col bg-white">
        {selectedUser ? (
          <>
            {/* Header */}
            <div className="h-16 border-b border-[#e4e8f0] flex items-center px-8 gap-4 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1b63d4] to-[#5b4fd4] flex items-center justify-center text-white text-sm font-bold shadow-sm">
                  {selectedUser.username[0].toUpperCase()}
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                  onlineUsers.includes(selectedUser._id) ? "bg-[#22c98a] pulse-online" : "bg-[#9ca3af]"
                }`} />
              </div>
              <div>
                <h2 className="text-[#1a1e2c] font-bold text-sm leading-tight">{selectedUser.username}</h2>
                <p className="text-[11px] text-[#8a94a8] font-medium">
                  {onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto py-4 bg-white">
              {currentMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-[#8a94a8] select-none">
                  <div className="w-16 h-16 bg-[#f7f8fa] border border-[#e4e8f0] rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                    <CheckCheck className="w-8 h-8 text-[#22c98a]/60" strokeWidth={2} />
                  </div>
                  <p className="font-bold text-[#1a1e2c] text-sm">No messages yet</p>
                  <p className="text-xs mt-1 text-[#8a94a8]">Send a message to say hello 👋</p>
                </div>
              ) : (
                currentMessages.map((msg) => {
                  const isOwn = msg.sender._id === user?.id || msg.sender.id === user?.id;
                  return (
                    <div key={msg._id} className="flex items-start gap-4 px-6 py-3 hover:bg-[#f7f8fa]/60 transition-colors group">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5 shadow-sm border ${
                        isOwn
                          ? "bg-gradient-to-br from-[#1b63d4] to-[#5b4fd4] border-[#1b63d4]/20"
                          : "bg-gradient-to-br from-slate-400 to-slate-500 border-slate-200"
                      }`}>
                        {msg.sender?.username?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2.5 mb-1">
                          <span className={`text-sm font-bold ${isOwn ? "text-[#1b63d4]" : "text-[#1a1e2c]"}`}>
                            {msg.sender?.username}
                          </span>
                          <span className="text-[10px] text-[#8a94a8] font-medium">
                            {format(new Date(msg.createdAt), "HH:mm")}
                          </span>
                        </div>
                        <p className="text-[#1a1e2c] text-sm leading-relaxed break-words">{msg.content}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-[#e4e8f0] bg-white">
              <div className="flex items-center gap-3 bg-[#f7f8fa] border border-[#e4e8f0] rounded-xl focus-within:border-[#1b63d4]/50 focus-within:ring-2 focus-within:ring-[#1b63d4]/12 px-4 py-2.5 transition">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder={`Message ${selectedUser.username}...`}
                  className="flex-1 bg-transparent text-[#1a1e2c] placeholder-[#a8b0c0] text-sm focus:outline-none"
                />
                <button
                  onClick={handleSend}
                  disabled={!message.trim()}
                  className="w-8 h-8 bg-[#1b63d4] hover:bg-[#1550b0] disabled:opacity-30 disabled:cursor-not-allowed rounded-full flex items-center justify-center transition shadow-[0_2px_8px_rgba(27,99,212,0.3)]"
                >
                  <Send className="w-3.5 h-3.5 text-white" strokeWidth={2} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 select-none bg-white">
            <div className="w-20 h-20 bg-[#f7f8fa] border border-[#e4e8f0] rounded-3xl flex items-center justify-center mb-6 shadow-sm">
              <MessageSquare className="w-9 h-9 text-[#1b63d4]/40" strokeWidth={2} />
            </div>
            <h3 className="text-xl font-bold text-[#1a1e2c]">Your direct messages</h3>
            <p className="text-sm mt-2 text-[#5a6275] max-w-xs leading-relaxed">
              Select a person from the list to start a private conversation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
