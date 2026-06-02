"use client";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useSocketStore } from "@/store/socketStore";
import { format } from "date-fns";
import { Pencil, Trash2, SmilePlus, FileText, Download } from "lucide-react";

const EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥"];

export default function MessageBubble({ message, roomId }) {
  const { user } = useAuthStore();
  const { socket } = useSocketStore();
  const [showActions, setShowActions] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const isOwn = message.sender?._id === user?.id;

  const handleEdit = () => {
    if (!editContent.trim()) return;
    socket?.emit("message:edit", { messageId: message._id, content: editContent });
    setIsEditing(false);
  };

  const handleDelete = () => {
    socket?.emit("message:delete", { messageId: message._id });
  };

  const handleReaction = (emoji) => {
    socket?.emit("message:reaction", { messageId: message._id, emoji });
    setShowEmojis(false);
  };

  if (message.isDeleted) {
    return (
      <div className={`flex w-full px-5 py-1 animate-fadeIn ${isOwn ? "justify-end" : "justify-start"}`}>
        <p
          className="text-xs italic px-4 py-2 rounded-2xl max-w-[70%]"
          style={{
            color: "#64748B",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          This message was deleted
        </p>
      </div>
    );
  }

  return (
    <div
      className={`flex w-full px-5 py-1.5 group relative ${isOwn ? "justify-end" : "justify-start"}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setShowEmojis(false); }}
    >
      <div className={`flex gap-2.5 max-w-[72%] sm:max-w-[75%] ${isOwn ? "flex-row-reverse items-end" : "items-end"}`}>

        {/* Sender Avatar (non-own only) */}
        {!isOwn && (
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0 mb-0.5 select-none"
            style={{ background: "linear-gradient(135deg, #7C3AED, #2563EB)" }}
          >
            {message.sender?.username?.[0]?.toUpperCase()}
          </div>
        )}

        <div className={`flex flex-col gap-1 ${isOwn ? "items-end" : "items-start"}`}>
          {/* Username label */}
          {!isOwn && (
            <span className="text-[11px] font-semibold text-cyan-400 pl-0.5 select-none">
              @{message.sender?.username}
            </span>
          )}

          {/* Bubble */}
          <div
            className="relative rounded-2xl px-4 py-2.5 text-sm shadow-md w-fit max-w-full"
            style={
              isOwn
                ? {
                    background: "linear-gradient(135deg, #7C3AED, #2563EB)",
                    color: "#fff",
                    borderBottomRightRadius: 6,
                    boxShadow: "0 4px 20px rgba(124,58,237,0.28)",
                  }
                : {
                    background: "rgba(26, 34, 53, 0.90)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    color: "#E2E8F0",
                    borderBottomLeftRadius: 6,
                  }
            }
          >
            {isEditing ? (
              <div
                className="flex gap-2 items-center animate-fadeIn rounded-xl p-1.5"
                style={{
                  background: "rgba(0,0,0,0.35)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  minWidth: 260,
                  maxWidth: "100%",
                }}
              >
                <input
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleEdit();
                    if (e.key === "Escape") setIsEditing(false);
                  }}
                  className="flex-1 bg-transparent text-sm text-white focus:outline-none px-2 h-7"
                  autoFocus
                />
                <button
                  onClick={handleEdit}
                  className="text-[10px] font-bold px-2.5 py-1 rounded-lg transition shrink-0 cursor-pointer"
                  style={{ background: "#22D3EE", color: "#060912" }}
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-[10px] font-bold px-2.5 py-1 rounded-lg transition shrink-0 cursor-pointer"
                  style={{ background: "rgba(255,255,255,0.08)", color: "#94A3B8" }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                {/* File Attachment */}
                {message.fileUrl && (
                  <div className="mb-2 mt-0.5 animate-fadeIn">
                    {message.fileType?.startsWith("image/") ? (
                      <div
                        className="relative overflow-hidden rounded-xl inline-block max-w-xs"
                        style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                      >
                        <img
                          src={`${process.env.NEXT_PUBLIC_SOCKET_URL}${message.fileUrl}`}
                          alt="attachment"
                          className="max-h-60 w-full object-cover rounded-xl transition duration-300 hover:scale-[1.02]"
                        />
                        <a
                          href={`${process.env.NEXT_PUBLIC_SOCKET_URL}${message.fileUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="absolute inset-0 flex items-center justify-center gap-2 text-white text-xs font-semibold opacity-0 hover:opacity-100 transition duration-200"
                          style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
                        >
                          <Download className="w-4 h-4" /> View image
                        </a>
                      </div>
                    ) : (
                      <a
                        href={`${process.env.NEXT_PUBLIC_SOCKET_URL}${message.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-3 text-xs rounded-xl p-2.5 transition max-w-full"
                        style={{
                          background: "rgba(34,211,238,0.06)",
                          border: "1px solid rgba(34,211,238,0.15)",
                          color: "#67E8F9",
                        }}
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: "rgba(34,211,238,0.10)" }}
                        >
                          <FileText className="w-4 h-4 text-cyan-400" />
                        </div>
                        <div className="text-left min-w-0">
                          <p className="font-bold text-white text-xs truncate">Shared file</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Click to download</p>
                        </div>
                      </a>
                    )}
                  </div>
                )}

                {/* Text */}
                {message.content && (
                  <p className="leading-relaxed break-words whitespace-pre-wrap text-[13.5px]">
                    {message.content}
                  </p>
                )}

                {/* Time + edited */}
                <div className="flex items-center justify-end gap-1.5 mt-1 select-none">
                  {message.isEdited && (
                    <span
                      className="text-[9px] italic"
                      style={{ color: isOwn ? "rgba(255,255,255,0.55)" : "#64748B" }}
                    >
                      (edited)
                    </span>
                  )}
                  <span
                    className="text-[9px] font-medium"
                    style={{ color: isOwn ? "rgba(255,255,255,0.65)" : "#64748B" }}
                  >
                    {format(new Date(message.createdAt), "HH:mm")}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Reactions */}
          {message.reactions?.length > 0 && (
            <div className={`flex flex-wrap gap-1 mt-0.5 ${isOwn ? "justify-end" : "justify-start"}`}>
              {message.reactions.filter((r) => r.users?.length > 0).map((r) => (
                <button
                  key={r.emoji}
                  onClick={() => handleReaction(r.emoji)}
                  className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs transition cursor-pointer"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.10)",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(34,211,238,0.30)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)"; }}
                >
                  <span className="text-[13px]">{r.emoji}</span>
                  <span className="text-[10px] font-bold text-cyan-400">{r.users?.length}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hover Action Bar */}
      {showActions && !isEditing && (
        <div
          className={`absolute top-0 flex items-center gap-0.5 animate-fadeIn z-10 ${isOwn ? "left-4" : "right-4"}`}
          style={{
            background: "rgba(14,21,37,0.96)",
            border: "1px solid rgba(255,255,255,0.10)",
            borderRadius: 12,
            padding: "4px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.50)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Emoji */}
          <div className="relative">
            <button
              onClick={() => setShowEmojis(!showEmojis)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition cursor-pointer text-slate-400 hover:text-white hover:bg-white/8"
              title="Add reaction"
              style={{ fontSize: 14 }}
            >
              <SmilePlus className="w-3.5 h-3.5" />
            </button>

            {showEmojis && (
              <div
                className={`absolute bottom-9 flex gap-0.5 animate-scaleIn z-50 ${isOwn ? "left-0" : "right-0"}`}
                style={{
                  background: "rgba(14,21,37,0.98)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  borderRadius: 14,
                  padding: "6px",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.60)",
                  backdropFilter: "blur(16px)",
                }}
              >
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(emoji)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-base transition hover:bg-white/8 hover:scale-125 cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Edit / Delete (own only) */}
          {isOwn && (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition cursor-pointer text-slate-400 hover:text-white hover:bg-white/8"
                title="Edit message"
              >
                <Pencil className="w-3 h-3" />
              </button>
              <button
                onClick={handleDelete}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition cursor-pointer text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                title="Delete message"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
