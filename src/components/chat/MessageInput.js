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

  return (
    <div className="p-4 border-t border-white/10 bg-transparent shrink-0">
      {file && (
        <div className="flex items-center gap-3 bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-2.5 mb-3 max-w-sm animate-fadeIn shadow-2xl">
          <div className="w-8 h-8 rounded-xl bg-[#22D3EE]/10 flex items-center justify-center text-[#22D3EE] shrink-0 border border-[#22D3EE]/20">
            <FileText className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-white font-bold truncate">{file.name}</p>
            <p className="text-[9px] text-[#34D399] font-semibold">Ready to send</p>
          </div>
          <button
            onClick={() => setFile(null)}
            className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:text-white transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-3 bg-slate-950/70 border border-white/10 rounded-2xl px-4 py-2.5 transition focus-within:border-[#22D3EE]/50 focus-within:ring-4 focus-within:ring-[#22D3EE]/10">
        <button
          onClick={() => fileRef.current?.click()}
          className="text-slate-400 hover:text-[#22D3EE] transition shrink-0 cursor-pointer"
          title="Attach file"
        >
          <Paperclip className="w-4.5 h-4.5" strokeWidth={2.5} />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <input
          type="text"
          value={content}
          onChange={handleTyping}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || "Type your message..."}
          className="flex-1 bg-transparent text-white placeholder-slate-500 text-sm focus:outline-none py-1"
        />

        <button
          onClick={handleSend}
          disabled={uploading || (!content.trim() && !file)}
          className="h-9 px-6 bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-full flex items-center justify-center transition shrink-0 shadow-md shadow-violet-950/20 text-white font-semibold text-xs cursor-pointer"
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
          ) : (
            "Send"
          )}
        </button>
      </div>
    </div>
  );
}
