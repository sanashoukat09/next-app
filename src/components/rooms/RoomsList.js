"use client";
import { useEffect, useState } from "react";
import { useChatStore } from "@/store/chatStore";
import { useSocketStore } from "@/store/socketStore";
import { Hash, Lock, Plus, Search, X, Users, Loader2 } from "lucide-react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function RoomsList({ onRoomSelect, activeRoomId }) {
  const { rooms, fetchRooms, setActiveRoom, unreadCounts } = useChatStore();
  const { socket } = useSocketStore();
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: "", description: "", isPrivate: false, password: "" });
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();

  useEffect(() => { fetchRooms(); }, []);

  const handleRoomClick = (room) => {
    setActiveRoom(room);
    socket?.emit("room:join", room._id);
    if (onRoomSelect) {
      onRoomSelect(room);
    } else {
      router.push("/chat");
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoom.name.trim()) { toast.error("Channel name is required"); return; }
    setIsCreating(true);
    try {
      const { data } = await api.post("/rooms", newRoom);
      toast.success("Channel created!");
      fetchRooms();
      setShowCreate(false);
      setNewRoom({ name: "", description: "", isPrivate: false, password: "" });
      handleRoomClick(data.room);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create channel");
    } finally {
      setIsCreating(false);
    }
  };

  const filtered = rooms.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="w-full flex flex-col shrink-0 h-full relative"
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
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Channels
          </h2>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-200 cursor-pointer"
            style={
              showCreate
                ? {
                    background: "linear-gradient(135deg, #7C3AED, #2563EB)",
                    border: "1px solid rgba(124,58,237,0.50)",
                    color: "#fff",
                  }
                : {
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#94A3B8",
                  }
            }
            onMouseEnter={(e) => {
              if (!showCreate) {
                e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                e.currentTarget.style.borderColor = "rgba(34,211,238,0.30)";
                e.currentTarget.style.color = "#22D3EE";
              }
            }}
            onMouseLeave={(e) => {
              if (!showCreate) {
                e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                e.currentTarget.style.color = "#94A3B8";
              }
            }}
            title="Create new channel"
          >
            <Plus
              className={`w-3.5 h-3.5 transition-transform duration-200 ${showCreate ? "rotate-45" : ""}`}
              strokeWidth={2.5}
            />
          </button>
        </div>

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
            placeholder="Search channels…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
          />
          {search && (
            <button onClick={() => setSearch("")} className="shrink-0 cursor-pointer">
              <X className="w-3 h-3 text-slate-500 hover:text-slate-300 transition" />
            </button>
          )}
        </div>
      </div>

      {/* Create Channel Form */}
      {showCreate && (
        <div
          className="mx-3 mt-3 rounded-2xl p-4 animate-fadeIn shrink-0"
          style={{
            background: "rgba(6,9,18,0.85)",
            border: "1px solid rgba(124,58,237,0.25)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.40)",
          }}
        >
          <p className="text-[10px] font-bold text-violet-400 uppercase tracking-widest mb-3">
            New Channel
          </p>
          <form onSubmit={handleCreateRoom} className="space-y-2.5">
            <input
              type="text"
              placeholder="channel-name"
              required
              value={newRoom.name}
              onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value.replace(/\s+/g, "-") })}
              className="w-full h-9 rounded-xl px-3 text-xs text-white placeholder-slate-600 focus:outline-none transition"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
              onFocus={(e) => { e.target.style.borderColor = "rgba(34,211,238,0.40)"; }}
              onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; }}
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newRoom.description}
              onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
              className="w-full h-9 rounded-xl px-3 text-xs text-white placeholder-slate-600 focus:outline-none transition"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
              onFocus={(e) => { e.target.style.borderColor = "rgba(34,211,238,0.40)"; }}
              onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; }}
            />
            <label className="flex items-center gap-2.5 text-[11px] text-slate-400 cursor-pointer select-none py-1">
              <input
                type="checkbox"
                checked={newRoom.isPrivate}
                onChange={(e) => setNewRoom({ ...newRoom, isPrivate: e.target.checked })}
                className="accent-violet-500 w-3.5 h-3.5 cursor-pointer"
              />
              Private channel (password protected)
            </label>
            {newRoom.isPrivate && (
              <input
                type="password"
                placeholder="Channel password"
                value={newRoom.password}
                onChange={(e) => setNewRoom({ ...newRoom, password: e.target.value })}
                className="w-full h-9 rounded-xl px-3 text-xs text-white placeholder-slate-600 focus:outline-none transition"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
                onFocus={(e) => { e.target.style.borderColor = "rgba(34,211,238,0.40)"; }}
                onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; }}
              />
            )}
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={isCreating}
                className="flex-1 h-8 rounded-xl text-[11px] font-bold text-white transition flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #7C3AED, #2563EB)",
                  opacity: isCreating ? 0.6 : 1,
                  boxShadow: "0 4px 14px rgba(124,58,237,0.25)",
                }}
              >
                {isCreating ? (
                  <><Loader2 className="w-3 h-3 animate-spin" />Creating…</>
                ) : "Create"}
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex-1 h-8 rounded-xl text-[11px] font-semibold text-slate-300 transition cursor-pointer"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rooms List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center mt-16 text-slate-500 select-none">
            <Hash className="w-7 h-7 mb-2 opacity-20" strokeWidth={2} />
            <p className="text-xs font-semibold text-slate-500">No channels found</p>
          </div>
        ) : (
          filtered.map((room, i) => {
            const isActive = activeRoomId === room._id;
            const unread = unreadCounts[room._id];
            return (
              <button
                key={room._id}
                onClick={() => handleRoomClick(room)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-all duration-200 group relative cursor-pointer animate-fadeIn"
                style={{
                  animationDelay: `${i * 25}ms`,
                  background: isActive ? "rgba(124,58,237,0.14)" : "transparent",
                  border: isActive ? "1px solid rgba(124,58,237,0.28)" : "1px solid transparent",
                  boxShadow: isActive ? "0 0 18px rgba(124,58,237,0.10)" : "none",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.borderColor = "transparent";
                  }
                }}
              >
                {/* Channel Icon */}
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200"
                  style={
                    isActive
                      ? { background: "rgba(124,58,237,0.22)", border: "1px solid rgba(124,58,237,0.35)" }
                      : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.06)" }
                  }
                >
                  {room.isPrivate ? (
                    <Lock className="w-3 h-3 text-amber-400" strokeWidth={2} />
                  ) : (
                    <Hash
                      className="w-3 h-3 transition-colors duration-200"
                      style={{ color: isActive ? "#A78BFA" : "#64748B" }}
                      strokeWidth={2}
                    />
                  )}
                </div>

                {/* Name */}
                <div className="flex-1 text-left min-w-0">
                  <p
                    className="text-[13px] font-semibold truncate transition-colors duration-200"
                    style={{ color: isActive ? "#F1F5F9" : "#94A3B8" }}
                  >
                    {room.name}
                  </p>
                </div>

                {/* Right side: active dot OR member count OR unread badge */}
                {isActive ? (
                  <div
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{
                      background: "#22D3EE",
                      boxShadow: "0 0 8px rgba(34,211,238,0.70)",
                    }}
                  />
                ) : unread > 0 ? (
                  <span
                    className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[9px] font-extrabold text-white shrink-0"
                    style={{
                      background: "#FB7185",
                      border: "1.5px solid rgba(6,9,18,0.80)",
                      boxShadow: "0 2px 6px rgba(251,113,133,0.35)",
                    }}
                  >
                    {unread}
                  </span>
                ) : (
                  <div
                    className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.06)",
                      borderRadius: 8,
                      padding: "2px 6px",
                    }}
                  >
                    <Users className="w-2.5 h-2.5 text-cyan-500" strokeWidth={2} />
                    <span className="text-[9px] font-bold text-slate-400">{room.members?.length || 0}</span>
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Footer: Create Channel */}
      <div
        className="p-3 shrink-0"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="w-full h-10 rounded-xl flex items-center justify-center gap-2 text-[12px] font-semibold transition-all duration-200 cursor-pointer"
          style={{
            background: "rgba(34,211,238,0.06)",
            border: "1px solid rgba(34,211,238,0.18)",
            color: "#22D3EE",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(34,211,238,0.12)";
            e.currentTarget.style.borderColor = "rgba(34,211,238,0.30)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(34,211,238,0.06)";
            e.currentTarget.style.borderColor = "rgba(34,211,238,0.18)";
          }}
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          Create Channel
        </button>
      </div>
    </div>
  );
}
