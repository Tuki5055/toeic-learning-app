import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Natsuki TOEIC Trainer",
  description: "TOEIC Part5 の文法問題を練習するアプリ",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Natsuki TOEIC Trainer",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2563eb",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <nav className="border-b border-gray-200 bg-white">
          <div className="mx-auto max-w-3xl px-4 py-3 flex items-center gap-6">
            <Link href="/" className="font-bold text-lg">
              Natsuki TOEIC Trainer
            </Link>
            <Link href="/study" className="text-sm hover:underline">
              学習
            </Link>
            <Link href="/review" className="text-sm hover:underline">
              復習
            </Link>
            <Link href="/history" className="text-sm hover:underline">
              履歴
            </Link>
            <Link href="/settings" className="text-sm hover:underline">
              設定
            </Link>
          </div>
        </nav>
        <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
