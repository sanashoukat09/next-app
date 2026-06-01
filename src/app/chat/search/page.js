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
    const regex = new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, index) =>
      regex.test(part)
        ? <span key={index} className="bg-[#f59e0b]/25 text-[#1a1e2c] px-0.5 rounded font-bold border border-[#f59e0b]/30">{part}</span>
        : part
    );
  };

  return (
    <div className="flex h-screen bg-[#f0f2f5] text-[#1a1e2c] overflow-hidden font-sans">
      <Sidebar />
      <RoomsList />

      <div className="flex-1 overflow-y-auto bg-white flex flex-col min-w-0">

        {/* Header */}
        <div className="h-16 border-b border-[#e4e8f0] flex items-center px-8 bg-white shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 bg-[#f7f8fa] rounded-xl flex items-center justify-center border border-[#e4e8f0]">
              <Search className="w-4 h-4 text-[#1b63d4]" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-[#1a1e2c] font-bold text-sm leading-tight">Search</h2>
              <p className="text-[#8a94a8] text-[11px] mt-0.5">Find messages across all channels</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-[#f7f8fa]">
          <div className="w-full max-w-3xl mx-auto bg-white border border-[#e4e8f0] rounded-2xl p-8 shadow-[0_4px_24px_rgba(0,0,0,0.05)] flex flex-col gap-6 animate-fadeIn">

            {/* Search Form */}
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-1 flex items-center bg-white border border-[#e4e8f0] rounded-xl focus-within:border-[#1b63d4] focus-within:ring-2 focus-within:ring-[#1b63d4]/15 transition px-3.5 h-[44px]">
                  <Search className="w-4 h-4 text-[#8a94a8] shrink-0" strokeWidth={2} />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search for any message..."
                    className="w-full bg-transparent pl-3 pr-4 text-[#1a1e2c] placeholder-[#a8b0c0] focus:outline-none text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching || !query.trim()}
                  className="h-[44px] bg-[#1b63d4] hover:bg-[#1550b0] disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 rounded-xl font-bold transition text-sm shadow-[0_2px_8px_rgba(27,99,212,0.25)] flex items-center gap-2"
                >
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  Search
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-2">
                {["Messages", "Files", "Channels"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSearchTarget(tab)}
                    className={`text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-lg transition border ${
                      searchTarget === tab
                        ? "bg-[#1b63d4] border-[#1b63d4] text-white shadow-sm"
                        : "bg-[#f7f8fa] border-[#e4e8f0] text-[#5a6275] hover:text-[#1a1e2c] hover:border-[#1b63d4]/20"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </form>

            {/* Results */}
            {isSearching ? (
              <div className="flex flex-col items-center justify-center py-16 animate-fadeIn">
                <Loader2 className="w-8 h-8 text-[#1b63d4] animate-spin mb-3" />
                <p className="text-[#8a94a8] text-xs font-semibold">Searching...</p>
              </div>
            ) : searched && results.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center animate-fadeIn">
                <div className="w-12 h-12 bg-[#f7f8fa] border border-[#e4e8f0] rounded-xl flex items-center justify-center mb-3">
                  <MessageSquare className="w-6 h-6 text-[#8a94a8]/50" strokeWidth={1.5} />
                </div>
                <p className="text-[#1a1e2c] font-bold text-sm">No results found</p>
                <p className="text-[#8a94a8] text-xs mt-1">Try a different keyword</p>
              </div>
            ) : results.length > 0 ? (
              <div className="space-y-3 animate-fadeIn">
                <p className="text-[10px] text-[#8a94a8] font-bold uppercase tracking-wider">
                  {results.length} result{results.length !== 1 ? "s" : ""} found
                </p>
                {results.map((msg) => (
                  <div key={msg._id} className="bg-white border border-[#e4e8f0] rounded-xl p-4 hover:border-[#1b63d4]/30 transition group animate-fadeIn">
                    <div className="flex items-center gap-3 mb-2.5">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1b63d4] to-[#5b4fd4] flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {msg.sender?.username?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0 flex items-center gap-2">
                        <span className="text-sm font-bold text-[#1a1e2c]">{msg.sender?.username}</span>
                        {msg.room && (
                          <span className="flex items-center gap-1 text-[9px] font-bold text-[#1b63d4] bg-[#eef3fd] px-2 py-0.5 rounded-md border border-[#dde8fa]">
                            <Hash className="w-2.5 h-2.5" />
                            {msg.room?.name || "Channel"}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[9px] text-[#8a94a8] font-medium shrink-0">
                        <Clock className="w-2.5 h-2.5" />
                        {format(new Date(msg.createdAt), "MMM d, yyyy · HH:mm")}
                      </div>
                    </div>
                    <p className="text-[#1a1e2c] text-sm leading-relaxed pl-10">
                      {highlightKeyword(msg.content, query)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-14 h-14 bg-[#f7f8fa] border border-[#e4e8f0] rounded-2xl flex items-center justify-center mb-4">
                  <Search className="w-7 h-7 text-[#8a94a8]/40" strokeWidth={1.5} />
                </div>
                <p className="text-[#5a6275] font-semibold text-sm">Search across all messages</p>
                <p className="text-[#8a94a8] text-xs mt-1">Type a keyword above to get started</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
