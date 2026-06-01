"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useSocketStore } from "@/store/socketStore";

export default function ChatLayout({ children }) {
  const { isAuthenticated, token, init } = useAuthStore();
  const { connect, disconnect } = useSocketStore();
  const router = useRouter();

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    connect(token);
    return () => disconnect();
  }, [isAuthenticated]);

  if (!isAuthenticated) return null;

  return <>{children}</>;
}