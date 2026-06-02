"use client";
import { useState, useRef } from "react";
import { useSocketStore } from "@/store/socketStore";
import { useAuthStore } from "@/store/authStore";
import { Send, Paperclip, X, Loader2, FileText } from "lucide-react";
import api from "@/lib/axios";
import toast from "react-hot-toast";

export default function MessageInput({ roomId, placeholder }) {
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const { socket } = useSocketStore();
  const { user } = useAuthStore();
  const fileRef = useRef();
  const typingTimeout = useRef();

  const handleTyping = (e) => {
    setContent(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
      socket?.emit("typing:start", { roomId });
    }
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      setIsTyping(false);
      socket?.emit("typing:stop", { roomId });
    }, 1500);
  };

  const handleSend = async () => {
    if (!content.trim() && !file) return;

    let fileUrl = "";
    let fileType = "";

    if (file) {
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const { data } = await api.post("/upload", formData);
        fileUrl = data.fileUrl;
        fileType = file.type;
      } catch {
        toast.error("File upload failed");
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    socket?.emit("message:send", {
      roomId,
      content: content.trim(),
      fileUrl,
      fileType,
    });

    setContent("");
    setFile(null);
    socket?.emit("typing:stop", { roomId });
    setIsTyping(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = !uploading && (content.trim() || file);

  return (
    <div className="nex-msg-input-bar">
      {/* File Preview */}
      {file && (
        <div
          className="flex items-center gap-3 rounded-2xl px-4 py-2.5 mb-3 animate-fadeIn max-w-sm"
          style={{
            background: "rgba(6,9,18,0.80)",
            border: "1px solid rgba(34,211,238,0.20)",
            boxShadow: "0 4px 16px rgba(0,0,0,0.30)",
          }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: "rgba(34,211,238,0.10)",
              border: "1px solid rgba(34,211,238,0.20)",
            }}
          >
            <FileText className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white truncate">{file.name}</p>
            <p className="text-[10px] font-semibold text-emerald-400">Ready to send</p>
          </div>
          <button
            onClick={() => setFile(null)}
            className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-500 hover:text-white transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Input Row */}
      <div className="nex-input-row w-full p-1 pl-4 pr-1 bg-[#1a2235] border-transparent focus-within:border-[#22D3EE] focus-within:bg-[#060912]">
        {/* Attach */}
        <button
          onClick={() => fileRef.current?.click()}
          className="shrink-0 transition-colors duration-200 cursor-pointer text-slate-500 hover:text-cyan-400"
          title="Attach file"
        >
          <Paperclip className="w-4 h-4" strokeWidth={2} />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={(e) => setFile(e.target.files[0])}
        />

        {/* Text */}
        <input
          type="text"
          value={content}
          onChange={handleTyping}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || "Type your message…"}
          style={{ caretColor: "#22D3EE" }}
        />

        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={!canSend}
          className={`shrink-0 flex h-10 w-10 items-center justify-center rounded-[12px] transition-all duration-200 cursor-pointer ${
            canSend ? 'bg-gradient-to-r from-violet-600 to-blue-600 shadow-md shadow-violet-500/20 hover:brightness-110' : 'bg-white/5 opacity-50 cursor-not-allowed'
          }`}
          title="Send message"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 text-white animate-spin" />
          ) : (
            <Send
              className="w-4 h-4"
              strokeWidth={2}
              style={{ color: canSend ? "#fff" : "#64748B" }}
            />
          )}
        </button>
      </div>
    </div>
  );
}
