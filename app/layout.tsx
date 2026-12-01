import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

// Googleアナリティクス（consilegy.com と同じプロパティ。ホスト名で分けて見る）
const GA_ID = "G-EZS96GZ6K7";

export const metadata: Metadata = {
  metadataBase: new URL("https://referral.consilegy.com"),
  title: "Consilegy 紹介パートナー",
  description: "Consilegyの製品を紹介して報酬を受け取る紹介パートナー向けページ",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        {children}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
        </Script>
      </body>
    </html>
  );
}
