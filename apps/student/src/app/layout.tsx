import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_STUDENT_URL ?? "http://localhost:3001"
  ),
  title: "悦语 · 我的小屋",
  description: "AI 学习陪伴 + 大学生哥哥姐姐",
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#1d70f5",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen text-ink-800">
        <main className="mx-auto w-full max-w-md px-4 pb-24 pt-4 sm:max-w-lg">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
