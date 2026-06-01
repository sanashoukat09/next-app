import { create } from "zustand";
import api from "@/lib/axios";

export const useChatStore = create((set, get) => ({
  rooms: [],
  activeRoom: null,
  messages: {},
  dmMessages: {},
  typingUsers: {},
  unreadCounts: {},
  isLoading: false,

  fetchRooms: async () => {
    try {
      const { data } = await api.get("/rooms");
      set({ rooms: data.rooms });
    } catch (err) {
      console.error(err);
    }
  },

  setActiveRoom: (room) => {
    set({ activeRoom: room });
    // Clear unread count
    set((state) => ({
      unreadCounts: { ...state.unreadCounts, [room._id]: 0 },
    }));
  },

  fetchMessages: async (roomId) => {
    try {
      const { data } = await api.get(`/messages/room/${roomId}`);
      set((state) => ({
        messages: { ...state.messages, [roomId]: data.messages },
      }));
    } catch (err) {
      console.error(err);
    }
  },

  fetchDMs: async (userId) => {
    try {
      const { data } = await api.get(`/messages/dm/${userId}`);
      set((state) => ({
        dmMessages: { ...state.dmMessages, [userId]: data.messages },
      }));
    } catch (err) {
      console.error(err);
    }
  },

  addMessage: (roomId, message) => {
    set((state) => {
      const existing = state.messages[roomId] || [];
      const alreadyExists = existing.some((m) => m._id === message._id);
      if (alreadyExists) return state;
      return {
        messages: { ...state.messages, [roomId]: [...existing, message] },
        unreadCounts: {
          ...state.unreadCounts,
          [roomId]: (state.unreadCounts[roomId] || 0) + 1,
        },
      };
    });
  },

  addDM: (userId, message) => {
    set((state) => {
      const existing = state.dmMessages[userId] || [];
      const alreadyExists = existing.some((m) => m._id === message._id);
      if (alreadyExists) return state;
      return {
        dmMessages: { ...state.dmMessages, [userId]: [...existing, message] },
      };
    });
  },

  updateMessage: (roomId, messageId, updates) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [roomId]: (state.messages[roomId] || []).map((m) =>
          m._id === messageId ? { ...m, ...updates } : m
        ),
      },
    }));
  },

  deleteMessage: (roomId, messageId) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [roomId]: (state.messages[roomId] || []).map((m) =>
          m._id === messageId ? { ...m, isDeleted: true } : m
        ),
      },
    }));
  },

  setTyping: (roomId, user, isTyping) => {
    set((state) => {
      const current = state.typingUsers[roomId] || [];
      const filtered = current.filter((u) => u.userId !== user.userId);
      return {
        typingUsers: {
          ...state.typingUsers,
          [roomId]: isTyping ? [...filtered, user] : filtered,
        },
      };
    });
  },
}));