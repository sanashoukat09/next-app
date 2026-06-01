"use client";
import { useEffect, useState } from "react";
import { useChatStore } from "@/store/chatStore";
import { useSocketStore } from "@/store/socketStore";
import { Hash, Lock, Plus, Search, X, Users } from "lucide-react";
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

  useEffect(() => {
    fetchRooms();
  }, []);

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
    if (!newRoom.name.trim()) {
      toast.error("Channel name is required");
      return;
    }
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
    <div className="w-72 bg-[#111827]/72 backdrop-blur-xl border border-white/10 rounded-[28px] flex flex-col shrink-0 h-full shadow-2xl relative overflow-hidden">
      
      {/* Header */}
      <div className="p-5 border-b border-white/10 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-sm tracking-wide uppercase">Channels</h2>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 border cursor-pointer ${
              showCreate
                ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-950/20"
                : "bg-slate-900/60 border-white/10 hover:bg-slate-900 hover:border-cyan-400/30 text-slate-300"
            }`}
            title="Create new channel"
          >
            <Plus className={`w-4 h-4 transition-all duration-200 ${showCreate ? "rotate-45" : ""}`} strokeWidth={2.5} />
          </button>
        </div>

        {/* Search */}
        <div className="flex items-center bg-slate-950/70 border border-white/10 rounded-xl focus-within:border-cyan-400/60 focus-within:ring-4 focus-within:ring-cyan-400/10 transition px-3 py-2">
          <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" strokeWidth={2} />
          <input
            type="text"
            placeholder="Search channels..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent pl-2 pr-1 text-xs text-white placeholder-slate-500 focus:outline-none"
          />
          {search && (
            <button onClick={() => setSearch("")} className="shrink-0 ml-1 cursor-pointer">
              <X className="w-3 h-3 text-slate-500 hover:text-white transition" />
            </button>
          )}
        </div>
      </div>

      {/* Floating Create Channel Form */}
      {showCreate && (
        <div className="p-4 mx-4 mt-4 border border-white/10 rounded-2xl bg-slate-950/90 backdrop-blur-md animate-fadeIn shadow-2xl space-y-3 z-50 absolute inset-x-0 top-18">
          <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">New Channel</p>
          <form onSubmit={handleCreateRoom} className="space-y-3">
            <input
              type="text"
              placeholder="Channel name"
              required
              value={newRoom.name}
              onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value.replace(/\s+/g, "-") })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50 transition h-9"
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newRoom.description}
              onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50 transition h-9"
            />
            <label className="flex items-center gap-2.5 text-[10px] text-slate-400 cursor-pointer select-none py-1">
              <input
                type="checkbox"
                checked={newRoom.isPrivate}
                onChange={(e) => setNewRoom({ ...newRoom, isPrivate: e.target.checked })}
                className="accent-cyan-400 w-3.5 h-3.5 cursor-pointer"
              />
              Private channel (password)
            </label>
            {newRoom.isPrivate && (
              <input
                type="password"
                placeholder="Channel password"
                value={newRoom.password}
                onChange={(e) => setNewRoom({ ...newRoom, password: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50 transition h-9"
              />
            )}
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={isCreating}
                className="flex-1 bg-gradient-to-r from-violet-600 to-blue-600 disabled:opacity-50 text-white text-[11px] font-bold py-2 rounded-xl transition shadow-md shadow-violet-950/20 cursor-pointer h-8 flex items-center justify-center"
              >
                {isCreating ? "Creating..." : "Create"}
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] font-bold py-2 rounded-xl transition border border-white/10 cursor-pointer h-8"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Channels List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center mt-16 text-slate-500 px-4 select-none">
            <Hash className="w-7 h-7 mb-2 opacity-30" strokeWidth={2} />
            <p className="text-xs text-center font-semibold text-slate-400">No channels found</p>
          </div>
        ) : (
          filtered.map((room) => {
            const isActive = activeRoomId === room._id;
            return (
              <button
                key={room._id}
                onClick={() => handleRoomClick(room)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 border relative group cursor-pointer ${
                  isActive
                    ? "bg-[#1E293B] border-[#22D3EE]/30 text-white shadow-md"
                    : "bg-transparent border-transparent hover:bg-slate-900/40 hover:border-white/5 text-slate-400 hover:text-white"
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition duration-200 ${
                  isActive
                    ? "bg-slate-950 border-[#22D3EE]/30 text-[#22D3EE]"
                    : "bg-slate-950/40 border-white/5 text-slate-500 group-hover:text-slate-300"
                }`}>
                  {room.isPrivate
                    ? <Lock className="w-3.5 h-3.5 text-amber-400" strokeWidth={2} />
                    : <Hash className="w-3.5 h-3.5" strokeWidth={2} />}
                </div>

                <div className="flex-1 text-left min-w-0">
                  <p className={`text-sm font-semibold truncate transition duration-150 ${
                    isActive ? "text-white" : "text-slate-300 group-hover:text-white"
                  }`}>
                    {room.name}
                  </p>
                </div>

                {/* Active cyan dot indicator */}
                {isActive ? (
                  <div className="h-2 w-2 bg-[#22D3EE] rounded-full shadow-[0_0_8px_#22D3EE] shrink-0 ml-auto" />
                ) : (
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-950/40 px-2 py-0.5 rounded-lg border border-white/5 font-medium shrink-0 group-hover:border-white/10 transition">
                    <Users className="w-2.5 h-2.5 text-cyan-400" strokeWidth={2} />
                    <span>{room.members?.length || 0}</span>
                  </div>
                )}

                {unreadCounts[room._id] > 0 && !isActive && (
                  <span className="bg-rose-500 text-white text-[9px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-bold shadow-sm border border-slate-900 ml-1">
                    {unreadCounts[room._id]}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Bottom Create Button */}
      <div className="p-4 border-t border-white/5 shrink-0">
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="w-full h-11 rounded-2xl border border-[#22D3EE]/30 bg-[#070B18]/60 hover:bg-[#22D3EE]/10 text-[#22D3EE] hover:text-[#22D3EE]/90 font-semibold text-xs transition duration-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Channel
        </button>
      </div>
    </div>
  );
}
