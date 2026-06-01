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
      <div className={`flex w-full px-6 py-1.5 animate-fadeIn ${isOwn ? "justify-end" : "justify-start"}`}>
        <p className="text-slate-400 text-xs italic bg-slate-950/40 border border-white/5 px-4 py-2 rounded-2xl max-w-[70%]">
          This message was deleted
        </p>
      </div>
    );
  }

  return (
    <div
      className={`flex w-full px-6 py-2 transition-all duration-150 relative group ${
        isOwn ? "justify-end" : "justify-start"
      }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setShowEmojis(false); }}
    >
      <div className={`flex flex-col gap-1 max-w-[70%] sm:max-w-[75%] shrink-0 ${
        isOwn ? "items-end" : "items-start"
      }`}>
        
        {/* Username for multi-member channels (outside bubble) */}
        {!isOwn && (
          <span className="text-[10px] font-semibold text-cyan-400 pl-1 select-none">
            @{message.sender?.username}
          </span>
        )}

        {/* The message bubble card */}
        <div
          className={`rounded-2xl px-4 py-3 text-sm shadow-md transition-all duration-200 border relative w-fit max-w-full ${
            isOwn
              ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white rounded-tr-sm border-violet-500/20"
              : "bg-slate-800 border-white/5 text-slate-100 rounded-tl-sm"
          }`}
        >
          {/* Editing state */}
          {isEditing ? (
            <div className="flex gap-2 items-center bg-slate-950/60 p-1.5 rounded-xl border border-white/5 animate-fadeIn w-80 max-w-full">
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
              <button onClick={handleEdit} className="text-[10px] bg-cyan-400 text-slate-950 font-bold px-2 py-1 rounded-lg transition shrink-0 cursor-pointer">Save</button>
              <button onClick={() => setIsEditing(false)} className="text-[10px] bg-slate-900 text-slate-300 font-bold px-2 py-1 rounded-lg border border-white/5 transition shrink-0 cursor-pointer">Cancel</button>
            </div>
          ) : (
            <>
              {/* File Attachment inside the bubble */}
              {message.fileUrl && (
                <div className="mb-2 mt-0.5 animate-fadeIn shrink-0">
                  {message.fileType?.startsWith("image/") ? (
                    <div className="relative group/img overflow-hidden rounded-xl border border-white/5 bg-slate-950 inline-block max-w-xs shadow-md">
                      <img
                        src={`${process.env.NEXT_PUBLIC_SOCKET_URL}${message.fileUrl}`}
                        alt="attachment"
                        className="max-h-60 object-cover rounded-xl group-hover/img:scale-[1.01] transition duration-200 w-full"
                      />
                      <a
                        href={`${process.env.NEXT_PUBLIC_SOCKET_URL}${message.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm opacity-0 group-hover/img:opacity-100 flex items-center justify-center gap-2 text-white font-semibold text-xs transition duration-200"
                      >
                        <Download className="w-4 h-4" /> View image
                      </a>
                    </div>
                  ) : (
                    <a
                      href={`${process.env.NEXT_PUBLIC_SOCKET_URL}${message.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-3 text-xs rounded-xl p-2.5 border transition max-w-full shrink-0 ${
                        isOwn
                          ? "bg-slate-950/40 border-violet-400/20 text-cyan-300 hover:text-cyan-200"
                          : "bg-slate-900 border-white/5 text-cyan-300 hover:text-cyan-200"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-cyan-400/10 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-cyan-300" />
                      </div>
                      <div className="text-left min-w-0">
                        <p className="font-bold text-white text-xs truncate">Shared file</p>
                        <p className="text-[9px] text-slate-400 mt-0.5">Click to download</p>
                      </div>
                    </a>
                  )}
                </div>
              )}

              {/* Text content inside the bubble */}
              {message.content && (
                <p className="leading-relaxed break-words whitespace-pre-wrap">{message.content}</p>
              )}
              
              {/* Bottom aligned time + edited status */}
              <div className="flex items-center justify-end gap-1.5 mt-1.5 select-none">
                {message.isEdited && (
                  <span className={`text-[9px] italic ${isOwn ? "text-white/60" : "text-slate-400"}`}>(edited)</span>
                )}
                <span className={`text-[9px] font-medium ${isOwn ? "text-white/70" : "text-slate-400"}`}>
                  {format(new Date(message.createdAt), "HH:mm")}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Reactions floating below the bubble card */}
        {message.reactions?.length > 0 && (
          <div className={`flex flex-wrap gap-1.5 mt-1 shrink-0 ${isOwn ? "justify-end" : "justify-start"}`}>
            {message.reactions.filter(r => r.users?.length > 0).map((r) => (
              <button
                key={r.emoji}
                onClick={() => handleReaction(r.emoji)}
                className="flex items-center gap-1.5 bg-slate-900 border border-white/10 rounded-full px-2 py-0.5 text-xs transition shadow-md hover:border-[#22D3EE]/30 cursor-pointer"
              >
                <span className="text-[12px]">{r.emoji}</span>
                <span className="text-cyan-400 font-bold text-[9px]">{r.users?.length}</span>
              </button>
            ))}
          </div>
        )}

      </div>

      {/* Floating Hover Action Buttons aligned opposite to the bubble */}
      {showActions && !isEditing && (
        <div className={`absolute top-2 flex items-center gap-1 bg-slate-900 border border-white/10 rounded-xl p-1 shadow-2xl animate-fadeIn z-10 ${
          isOwn ? "left-6" : "right-6"
        }`}>
          <div className="relative">
            <button
              onClick={() => setShowEmojis(!showEmojis)}
              className="w-7 h-7 hover:bg-slate-800 rounded-lg flex items-center justify-center transition text-slate-400 hover:text-white cursor-pointer"
              title="Add reaction"
            >
              <SmilePlus className="w-4 h-4" />
            </button>
            {showEmojis && (
              <div className={`absolute bottom-9 bg-slate-900 border border-white/10 rounded-xl p-1.5 flex gap-1 shadow-2xl animate-fadeIn z-50 ${
                isOwn ? "left-0" : "right-0"
              }`}>
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(emoji)}
                    className="hover:bg-slate-800 rounded-lg w-8 h-8 flex items-center justify-center text-base transition hover:scale-125 cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
          {isOwn && (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="w-7 h-7 hover:bg-slate-800 rounded-lg flex items-center justify-center transition text-slate-400 hover:text-white cursor-pointer"
                title="Edit message"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDelete}
                className="w-7 h-7 hover:bg-rose-500/10 rounded-lg flex items-center justify-center transition text-slate-400 hover:text-rose-400 cursor-pointer"
                title="Delete message"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
