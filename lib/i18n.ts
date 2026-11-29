// 画面とメールの言語。日本語（ja）と英語（en）。管理画面は日本語のまま。
// 紹介者の言語は partners.locale に保存する（申込時の画面で決まり、登録情報で変えられる）。
// ログイン前の画面は URL で決まる：/ と /login/ は日本語、/en/ と /en/login/ は英語。

export type Locale = "ja" | "en";

export function toLocale(v: unknown): Locale {
  return v === "en" ? "en" : "ja";
}

// ログイン前の画面のパス（英語は /en を前に付ける）
export function publicPath(locale: Locale, path: string): string {
  return locale === "en" ? `/en${path === "/" ? "/" : path}` : path;
}

export function money(locale: Locale, n: number): string {
  const v = Math.trunc(n);
  return locale === "en" ? `¥${v.toLocaleString("en-US")}` : `${v.toLocaleString("ja-JP")}円`;
}

export function date(locale: Locale, d: Date | string | null | undefined): string {
  if (!d) return "—";
  const x = typeof d === "string" ? new Date(d) : d;
  return locale === "en"
    ? x.toLocaleDateString("en-US", { timeZone: "Asia/Tokyo", year: "numeric", month: "short", day: "numeric" })
    : x.toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" });
}

// 報酬ルールの英語表記（ラベルはDBに日本語で入っているので、数値から組み立てる）
export function ruleLabel(
  locale: Locale,
  r: { kind: string; label: string; rate?: number | null; period_months?: number | null; once?: boolean | null; fixed_amount?: number | null; fixed_months?: number | null },
): string {
  if (locale === "ja") return r.label;
  const pct = r.rate != null ? `${Math.round(r.rate * 1000) / 10}%` : "";
  if (r.kind === "monthly_rate" && pct) {
    return `${pct} of the base plan's monthly fee (excl. tax, as actually paid)${r.period_months ? ` for ${r.period_months} months` : ""}`;
  }
  if (r.kind === "service_rate" && pct) {
    return `${pct} of paid onboarding, adoption and operations support (excl. tax)${r.once ? ", once" : ""}`;
  }
  if (r.kind === "fixed" && r.fixed_amount != null) {
    return `${money("en", r.fixed_amount)} per month${r.fixed_months ? ` for ${r.fixed_months} months` : ""}`;
  }
  return r.label;
}

const ja = {
  brandCaption: "紹介パートナー",
  homeAria: "Consilegy 紹介パートナー ホーム",
  nav: {
    myPage: "マイページ",
    admin: "管理",
    products: "紹介できる製品",
    login: "ログイン",
    signup: "パートナー登録",
    signupShort: "登録",
    langSwitch: "English",
    langSwitchShort: "EN",
    langSwitchHref: "/en/",
  },
  myNav: {
    aria: "マイページ",
    items: ["ホーム", "紹介する", "紹介案件", "報酬・支払い", "登録情報"],
    short: ["ホーム", "紹介する", "案件", "報酬", "設定"],
  },
  saved: "保存しました。",
  shell: {
    honorific: (n: string) => `${n} さん`,
    role: "紹介パートナー",
    helpTitle: "いいつながりを、次の一歩に。",
    helpBody: "紹介文や資料は「紹介する」から、いつでも取り出せます。",
    helpLink: "紹介キットを見る →",
    logout: "ログアウト",
    footer: "Consilegy 紹介パートナー",
    rules: "紹介の決まり ↗",
  },
  status: {
    pending: "受理待ち",
    accepted: "受理",
    existing_contact: "既存接点あり",
    out_of_scope: "対象外",
    confirmed: "紹介者確定",
    paying: "有料契約中",
    ended: "報酬期間終了",
    expired: "失効",
    cancelled: "解約",
  } as Record<string, string>,
  commissionStatus: {
    held: "保留",
    confirmed: "確定",
    paid: "支払済み",
    cancelled: "取消",
    offset: "相殺",
  } as Record<string, string>,
  kind: { monthly_rate: "月額", service_rate: "導入支援", fixed: "定額" } as Record<string, string>,
  connection: {
    introduce: "私からメール・チャットでつなぐ",
    meet: "三者で会う・オンラインで話す",
    contact_ok: "山口から直接連絡してよいと、紹介先の了承を得ている",
  } as Record<string, string>,
  errors: {
    nameEmail: "お名前とメールアドレスを入れてください",
    terms: "紹介の決まりへの同意が必要です",
    invoice: "インボイス登録番号は T＋13桁 で入れてください",
    bank: "銀行コード4桁・支店コード3桁・口座番号7桁・口座名義（カナ）を入れてください",
    productCompany: "製品と会社名を入れてください",
    consent: "紹介先の同意の確認が必要です",
    contact: "山口から直接連絡する場合は、紹介先の連絡先を入れてください",
    productUnavailable: "この製品は今は紹介を受け付けていません",
  },
  mail: {
    footer: [
      "──────────",
      "Consilegy 紹介パートナー",
      "Consilegy合同会社",
      "https://referral.consilegy.com",
      "お問い合わせ：https://consilegy.com/contact/",
    ].join("\n"),
    loginSubject: "【Consilegy 紹介パートナー】ログインリンク",
    loginBody: (link: string, min: number) => [
      "Consilegy 紹介パートナーのログインリンクです。",
      "下のリンクを開き、「ログインする」ボタンを押してください。",
      "",
      link,
      "",
      `このリンクの有効期限は${min}分で、1回だけ使えます。`,
      "お心当たりのない場合は、このメールを破棄してください。",
    ].join("\n"),
    bankChangedSubject: "【Consilegy 紹介パートナー】振込先が変更されました",
    bankChangedBody: (name: string, last4: string) =>
      `${name} 様\n\n振込先が変更されました（口座番号 下4桁：${last4}）。\nお心当たりのない場合は、お問い合わせフォームからご連絡ください。\nhttps://consilegy.com/contact/`,
    needBankSubject: "【Consilegy 紹介パートナー】振込先のご登録のお願い",
    needBankBody: (name: string, url: string) =>
      `${name} 様\n\nお支払いできる報酬が確定しました。マイページの「登録情報」から振込先をご登録ください。\n${url}`,
    paidSubject: "【Consilegy 紹介パートナー】報酬をお振込みしました",
    paidBody: (name: string, month: string, amount: number, paidOn: string, url: string) =>
      `${name} 様\n\n${month}分の報酬 ${amount.toLocaleString("ja-JP")}円 をお振込みしました（${paidOn}）。\n支払通知書（PDF）と明細は、マイページの「報酬・支払い」でご確認いただけます。\n${url}`,
  },
};

export type Messages = typeof ja;

const en: Messages = {
  brandCaption: "Referral Partners",
  homeAria: "Consilegy Referral Partners home",
  nav: {
    myPage: "My page",
    admin: "Admin",
    products: "Products",
    login: "Log in",
    signup: "Become a partner",
    signupShort: "Join",
    langSwitch: "日本語",
    langSwitchShort: "JP",
    langSwitchHref: "/",
  },
  myNav: {
    aria: "My page",
    items: ["Home", "Refer", "Referrals", "Rewards", "Settings"],
    short: ["Home", "Refer", "Referrals", "Rewards", "Settings"],
  },
  saved: "Saved.",
  shell: {
    honorific: (n: string) => n,
    role: "Referral partner",
    helpTitle: "Turn a good connection into a next step.",
    helpBody: "Your referral messages and materials are always under \"Refer\".",
    helpLink: "Open your referral kit →",
    logout: "Log out",
    footer: "Consilegy Referral Partners",
    rules: "Partner guidelines ↗",
  },
  status: {
    pending: "Under review",
    accepted: "Accepted",
    existing_contact: "Already in contact",
    out_of_scope: "Not eligible",
    confirmed: "Referrer confirmed",
    paying: "Paying customer",
    ended: "Reward period ended",
    expired: "Expired",
    cancelled: "Cancelled",
  },
  commissionStatus: {
    held: "On hold",
    confirmed: "Confirmed",
    paid: "Paid",
    cancelled: "Cancelled",
    offset: "Offset",
  },
  kind: { monthly_rate: "Monthly fee", service_rate: "Onboarding support", fixed: "Fixed" },
  connection: {
    introduce: "I'll introduce you by email or chat",
    meet: "We'll meet or talk online, all three of us",
    contact_ok: "They agreed that Consilegy can contact them directly",
  },
  errors: {
    nameEmail: "Please enter your name and email address.",
    terms: "Please agree to the partner guidelines.",
    invoice: "Enter the invoice registration number as T followed by 13 digits.",
    bank: "Enter a 4-digit bank code, 3-digit branch code, 7-digit account number and the account holder name in katakana.",
    productCompany: "Please enter the product and company name.",
    consent: "Please confirm that the company agreed to be introduced.",
    contact: "If Consilegy is to contact them directly, please enter their contact details.",
    productUnavailable: "This product is not accepting referrals right now.",
  },
  mail: {
    footer: [
      "----------",
      "Consilegy Referral Partners",
      "Consilegy LLC",
      "https://referral.consilegy.com/en/",
      "Contact: https://consilegy.com/en/contact/",
    ].join("\n"),
    loginSubject: "[Consilegy Referral Partners] Your login link",
    loginBody: (link: string, min: number) => [
      "Here is your login link for Consilegy Referral Partners.",
      "Open the link below and press \"Log in\".",
      "",
      link,
      "",
      `The link expires in ${min} minutes and can be used once.`,
      "If you did not request this, you can ignore this email.",
    ].join("\n"),
    bankChangedSubject: "[Consilegy Referral Partners] Your payout account was changed",
    bankChangedBody: (name: string, last4: string) =>
      `Hi ${name},\n\nYour payout account was changed (account number ending in ${last4}).\nIf you did not make this change, please contact us.\nhttps://consilegy.com/en/contact/`,
    needBankSubject: "[Consilegy Referral Partners] Please add your payout account",
    needBankBody: (name: string, url: string) =>
      `Hi ${name},\n\nYou have confirmed rewards ready to be paid. Please add your payout account under "Settings" on your partner page.\n${url}`,
    paidSubject: "[Consilegy Referral Partners] Your reward has been paid",
    paidBody: (name: string, month: string, amount: number, paidOn: string, url: string) =>
      `Hi ${name},\n\nWe have transferred your reward for ${month}: ¥${amount.toLocaleString("en-US")} (${paidOn}).\nYour payment statement (PDF) and details are under "Rewards" on your partner page.\n${url}`,
  },
};

export function messages(locale: Locale): Messages {
  return locale === "en" ? en : ja;
}
