import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Next.js ルーティング学習",
    template: "%s | Next.js ルーティング学習",
  },
  description: "Next.js 16 App Router のルート構成を実際に触って学ぶデモ",
};

export default function RootLayout({ children, auth }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <div className="site-shell">
          <header className="site-header">
            <Link href="/" className="brand">
              Next.js ルーティング学習
            </Link>
            <nav className="site-nav" aria-label="主要なルーティング例">
              <Link href="/blog">動的ルート</Link>
              <Link href="/shop/clothes/tops">キャッチオール</Link>
              <Link href="/guide">オプショナル</Link>
              <Link href="/about">ルートグループ</Link>
              <Link href="/server-actions">Server Actions</Link>
              <Link href="/login" className="nav-cta">
                ログイン・モーダル
              </Link>
            </nav>
          </header>
          <main className="site-main">{children}</main>
          <footer className="site-footer">
            <span>Next.js 16 のルート規約を確認するデモ</span>
            <Link href="/legacy-blog">Proxy のリダイレクト例</Link>
          </footer>
        </div>
        {auth}
      </body>
    </html>
  );
}
