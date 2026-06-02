"use client";
import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import RoomsList from "@/components/rooms/RoomsList";
import api from "@/lib/axios";
import { Search, MessageSquare, Hash, Loader2, Clock } from "lucide-react";
import { format } from "date-fns";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchTarget, setSearchTarget] = useState("Messages");

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    setIsSearching(true);
    setSearched(true);
    try {
      const { data } = await api.get(`/messages/search?q=${encodeURIComponent(query)}`);
      setResults(data.messages);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const highlightKeyword = (text, keyword) => {
    if (!keyword.trim()) return text;
    const regex = new RegExp(
      `(${keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
      "gi"
    );
    const parts = text.split(regex);
    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark
          key={index}
          style={{
            background: "rgba(251,191,36,0.20)",
            color: "#FCD34D",
            borderRadius: 4,
            padding: "0 2px",
            fontWeight: 700,
          }}
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="nex-app-shell">
      <Sidebar />
      <div className="hidden md:block w-[260px] shrink-0 h-full">
        <RoomsList />
      </div>

      {/* Main Content */}
      <div className="nex-workspace flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Header */}
        <div className="nex-header-bar shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center bg-cyan-500/10 border border-cyan-500/20"
            >
              <Search className="w-4 h-4 text-cyan-400" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-white font-bold text-sm leading-tight">Search</h2>
              <p className="text-slate-500 text-[11px] mt-0.5">Find messages across all channels</p>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="w-full max-w-3xl mx-auto">

            {/* Search Form */}
            <form onSubmit={handleSearch} className="space-y-4 animate-fadeInUp">
              {/* Input + Button */}
              <div className="flex gap-3">
                <div className="nex-input-row flex-1 p-0 px-4 h-[50px] bg-[#060912]/60">
                  <Search className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={2} />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search for any message…"
                    className="w-full bg-transparent text-white text-sm placeholder-slate-600 focus:outline-none"
                    style={{ caretColor: "#22D3EE" }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching || !query.trim()}
                  className="nex-btn px-6 shrink-0"
                  style={{ height: 50, borderRadius: 16, minWidth: 110 }}
                >
                  {isSearching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <><Search className="w-4 h-4" /> Search</>
                  )}
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-2">
                {["Messages", "Files", "Channels"].map((tab) => {
                  const isActive = searchTarget === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setSearchTarget(tab)}
                      className={`text-[11px] font-bold uppercase tracking-wider px-4 py-2 rounded-xl transition-all duration-200 border cursor-pointer ${
                        isActive 
                        ? 'bg-violet-500/20 border-violet-500/40 text-violet-300' 
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-300 hover:border-white/20'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </form>

            {/* Results */}
            <div className="mt-6">
              {isSearching ? (
                <div className="flex flex-col items-center justify-center py-16 animate-fadeIn">
                  <Loader2 className="w-8 h-8 text-violet-400 animate-spin mb-3" />
                  <p className="text-slate-400 text-sm font-semibold">Searching…</p>
                </div>
              ) : searched && results.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center animate-fadeIn">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-white/5 border border-white/10">
                    <MessageSquare className="w-7 h-7 text-slate-600 opacity-60" strokeWidth={1.5} />
                  </div>
                  <p className="text-white font-bold text-sm">No results found</p>
                  <p className="text-slate-500 text-xs mt-1">Try a different keyword</p>
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-3 animate-fadeIn">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-4">
                    {results.length} result{results.length !== 1 ? "s" : ""} found
                  </p>
                  {results.map((msg, i) => (
                    <div
                      key={msg._id}
                      className="nex-card rounded-2xl p-4 transition-all duration-200 animate-fadeIn hover:border-violet-500/30 hover:bg-[#1a2235]/80"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div className="flex items-center gap-3 mb-2.5">
                        <div
                          className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0"
                          style={{ background: "linear-gradient(135deg, #7C3AED, #2563EB)" }}
                        >
                          {msg.sender?.username?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0 flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{msg.sender?.username}</span>
                          {msg.room && (
                            <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                              <Hash className="w-2.5 h-2.5" />
                              {msg.room?.name || "Channel"}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Clock className="w-2.5 h-2.5 text-slate-500" />
                          <span className="text-[10px] text-slate-500 font-medium">
                            {format(new Date(msg.createdAt), "MMM d, yyyy · HH:mm")}
                          </span>
                        </div>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed pl-10 break-words">
                        {highlightKeyword(msg.content, query)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center animate-fadeIn">
                  <div className="w-16 h-16 rounded-[24px] flex items-center justify-center mb-5 bg-cyan-500/10 border border-cyan-500/20">
                    <Search className="w-7 h-7 text-cyan-500 opacity-50" strokeWidth={1.5} />
                  </div>
                  <p className="text-white font-semibold text-sm">Search across all messages</p>
                  <p className="text-slate-500 text-xs mt-1.5">Type a keyword above to get started</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
