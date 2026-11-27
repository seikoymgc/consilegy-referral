import Image from "next/image";
import Link from "next/link";
import type { Partner } from "@/lib/auth";
import { messages, publicPath, type Locale } from "@/lib/i18n";

// ヘッダーには常に「ログイン」（ログイン中は「マイページ」）
// ログイン前は locale（URLの言語）、ログイン中は紹介者の言語で出す
export function Header({ partner, locale }: { partner: Partner | null; locale?: Locale }) {
  const lang = partner?.locale ?? locale ?? "ja";
  const t = messages(lang);
  return (
    <header className="topbar">
      <Link
        href={publicPath(lang, "/")}
        className="brand"
        aria-label={t.homeAria}
      >
        <Image
          src="/images/consilegy-logo.svg"
          alt="Consilegy"
          width={155}
          height={28}
          className="brand-logo"
        />
        <span className="brand-caption">{t.brandCaption}</span>
      </Link>
      <nav>
        {partner ? (
          <>
            <Link href="/my/">{t.nav.myPage}</Link>
            {partner.role === "admin" && <Link href="/admin/">{t.nav.admin}</Link>}
          </>
        ) : (
          <>
            <Link
              href={t.nav.langSwitchHref}
              hrefLang={lang === "en" ? "ja" : "en"}
              className="header-lang-link"
              aria-label={t.nav.langSwitch}
            >
              <span className="label-full">{t.nav.langSwitch}</span>
              <span className="label-short">{t.nav.langSwitchShort}</span>
            </Link>
            <Link href={`${publicPath(lang, "/")}#products`} className="header-product-link">
              {t.nav.products}
            </Link>
            <Link href={publicPath(lang, "/login/")}>{t.nav.login}</Link>
            <Link href={`${publicPath(lang, "/")}#signup`} className="button action-primary header-cta">
              <span className="label-full">{t.nav.signup}</span>
              <span className="label-short">{t.nav.signupShort}</span>{" "}
              <span aria-hidden="true">↗</span>
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export function MyNav({ current, locale = "ja" }: { current: string; locale?: Locale }) {
  const t = messages(locale).myNav;
  const items = ["/my/", "/my/products/", "/my/referrals/", "/my/rewards/", "/my/settings/"].map(
    (href, i) => [href, t.items[i]],
  );
  const shortLabels = t.short;
  return (
    <nav className="subnav partner-nav" aria-label={t.aria}>
      {items.map(([href, label], index) => (
        <Link
          key={href}
          aria-label={label}
          className={href === "/my/products/" ? "nav-primary" : undefined}
          href={href}
          aria-current={current === href ? "page" : undefined}
        >
          <span className="nav-number" aria-hidden="true">
            0{index + 1}
          </span>
          <span className="nav-label-full">{label}</span>
          <span className="nav-label-short">{shortLabels[index]}</span>
          <span className="nav-arrow" aria-hidden="true">
            ↗
          </span>
        </Link>
      ))}
    </nav>
  );
}

export function AdminNav({ current }: { current: string }) {
  const items = [
    ["/admin/", "概要"],
    ["/admin/products/", "製品と報酬ルール"],
    ["/admin/partners/", "紹介者"],
    ["/admin/referrals/", "紹介案件"],
    ["/admin/payouts/", "支払い"],
  ];
  return (
    <nav className="subnav">
      {items.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={current === href ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function Notice({
  params,
  locale = "ja",
}: {
  params: { error?: string; saved?: string };
  locale?: Locale;
}) {
  return (
    <>
      {params.error && <p className="alert error">{params.error}</p>}
      {params.saved && (
        <p className="alert ok">
          {params.saved === "1" ? messages(locale).saved : params.saved}
        </p>
      )}
    </>
  );
}
