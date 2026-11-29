import Link from "next/link";
import { Header } from "@/components/Header";
import { AutoSubmit } from "@/components/AutoSubmit";
import { publicPath, type Locale } from "@/lib/i18n";

const copy = {
  ja: {
    title: "ログイン",
    sent: "ご登録のメールアドレスにログインリンクを送りました。メールのリンクを開いてください（有効期限15分）。",
    expired: "ログインリンクの有効期限が切れたか、すでに使われています。もう一度お送りします。",
    email: "メールアドレス",
    send: "ログインリンクを送る",
    notYet: "まだ登録していない方は",
    apply: "紹介パートナーに申し込む",
    moving: "マイページに移動しています…",
    fallback: "切り替わらないときは、下のボタンを押してください。",
    toMyPage: "マイページへ",
    badLink: "リンクが正しくありません。",
    resend: "もう一度ログインリンクを送る",
  },
  en: {
    title: "Log in",
    sent: "If this email address is registered, we've sent a login link to it. Please open the link in the email (it expires in 15 minutes).",
    expired: "This login link has expired or has already been used. Please request a new one.",
    email: "Email address",
    send: "Send login link",
    notYet: "Not a partner yet?",
    apply: "Apply to become a referral partner",
    moving: "Taking you to your partner page…",
    fallback: "If nothing happens, press the button below.",
    toMyPage: "Go to my page",
    badLink: "This link is not valid.",
    resend: "Send a new login link",
  },
};

export function LoginView({ locale, sent, expired }: { locale: Locale; sent?: string; expired?: string }) {
  const t = copy[locale];
  return (
    <>
      <Header partner={null} locale={locale} />
      <main className="narrow">
        <h1>{t.title}</h1>
        {sent && <p className="alert ok">{t.sent}</p>}
        {expired && <p className="alert error">{t.expired}</p>}
        <form action="/api/login/" method="post" className="card stack">
          <input type="hidden" name="locale" value={locale} />
          <label>
            {t.email}
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <button type="submit">{t.send}</button>
        </form>
        <p>
          {t.notYet} <Link href={`${publicPath(locale, "/")}#signup`}>{t.apply}</Link>
        </p>
      </main>
    </>
  );
}

// メールのリンクを開いた画面。開くとそのままマイページへ進む（自動で動かないときだけボタンを押してもらう）
export function VerifyView({ locale, token }: { locale: Locale; token?: string }) {
  const t = copy[locale];
  return (
    <>
      <Header partner={null} locale={locale} />
      <main className="narrow">
        <h1>{t.title}</h1>
        {token ? (
          <form id="verify-form" action="/api/auth/verify/" method="post" className="card stack">
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="locale" value={locale} />
            <p>{t.moving}</p>
            <p className="label">{t.fallback}</p>
            <button type="submit">{t.toMyPage}</button>
            <AutoSubmit formId="verify-form" />
          </form>
        ) : (
          <p className="alert error">
            {t.badLink}
            <a href={publicPath(locale, "/login/")}>{t.resend}</a>
          </p>
        )}
      </main>
    </>
  );
}
