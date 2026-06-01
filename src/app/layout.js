import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "NexChat",
  description: "Modern real-time chat application",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#070B18] text-[#F8FAFC] antialiased`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#111827",
              color: "#F8FAFC",
              border: "1px solid rgba(148, 163, 184, 0.18)",
              borderRadius: "12px",
              fontSize: "14px",
              backdropFilter: "blur(12px)",
            },
          }}
        />
      </body>
    </html>
  );
}