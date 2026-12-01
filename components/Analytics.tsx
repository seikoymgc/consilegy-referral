"use client";

import Script from "next/script";
import { useEffect } from "react";

// 公開LP（/ と /en/）だけで読み込むGoogleアナリティクス。
// ログイン後の画面やログインリンク（トークン付きURL）には入れない。
const GA_ID = "G-EZS96GZ6K7";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function Analytics() {
  useEffect(() => {
    // 登録フォームの送信を計測（?f= の番号も一緒に送る）
    const f = new URLSearchParams(window.location.search).get("f") ?? "";
    const onSubmit = (e: Event) => {
      const form = e.target as HTMLFormElement | null;
      if (!form || !form.action.includes("/api/signup")) return;
      window.gtag?.("event", "sign_up", { method: "referral_form", f });
    };
    document.addEventListener("submit", onSubmit, true);
    return () => document.removeEventListener("submit", onSubmit, true);
  }, []);

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
