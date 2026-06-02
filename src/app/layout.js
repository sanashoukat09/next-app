import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "NexChat — Real-time Chat",
  description: "Premium real-time chat platform with rooms, direct messages, and file sharing.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="bg-[#060912] text-[#F1F5F9] antialiased font-sans">
        {children}
        <Toaster
          position="top-right"
          gutter={10}
          toastOptions={{
            duration: 3500,
            style: {
              background: "rgba(14, 21, 37, 0.95)",
              color: "#F1F5F9",
              border: "1px solid rgba(255,255,255,0.10)",
              borderRadius: "14px",
              fontSize: "13px",
              fontWeight: "500",
              backdropFilter: "blur(20px)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.50), 0 0 0 1px rgba(124,58,237,0.15)",
              padding: "14px 18px",
              maxWidth: "360px",
            },
            success: {
              iconTheme: { primary: "#34D399", secondary: "#060912" },
            },
            error: {
              iconTheme: { primary: "#FB7185", secondary: "#060912" },
            },
          }}
        />
      </body>
    </html>
  );
}