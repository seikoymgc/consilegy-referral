import { PartnerShell } from "@/components/PartnerShell";
import { requirePartner } from "@/lib/auth";
import { Notice } from "@/components/Header";
import type { Locale } from "@/lib/i18n";

export const instant = false;

const copy = {
  ja: {
    title: "登録情報",
    description: "プロフィールや報酬の受け取り方法、振込先を管理します。",
    profile: "基本情報",
    name: "お名前",
    company: "会社名・屋号",
    email: "メールアドレス",
    phone: "電話番号",
    language: "表示とメールの言語",
    payout: "報酬の受け取り",
    payoutBank: "銀行振込で受け取る",
    payoutNone: "受け取らない",
    invoice: "インボイス登録番号（お持ちの方。T＋13桁）",
    marketing: "お知らせメールを受け取る",
    save: "保存する",
    code: "あなたの紹介コード：",
    bankTitle: "振込先",
    bankLead: "",
    registered: "登録済み：口座番号 下4桁",
    bankCode: "銀行コード（4桁）",
    branchCode: "支店コード（3桁）",
    accountType: "口座種別",
    ordinary: "普通",
    checking: "当座",
    accountNumber: "口座番号（7桁）",
    holder: "口座名義（カナ）",
    change: "振込先を変更する",
    add: "振込先を登録する",
    bankNote: "振込先は暗号化して保存し、表示は下4桁だけです。変更すると登録メールにお知らせが届きます。",
    account: "アカウントの管理",
    logout: "ログアウト",
    withdrawSummary: "退会の手続きについて",
    withdrawNote: "退会すると新しい紹介は登録できなくなります。確定済みで未払いの報酬は、次の支払日にお支払いします。",
    withdrawCheck: "退会します",
    withdraw: "退会する",
  },
  en: {
    title: "Settings",
    description: "Manage your profile, how you receive rewards, and your payout account.",
    profile: "Profile",
    name: "Name",
    company: "Company or business name",
    email: "Email address",
    phone: "Phone number",
    language: "Language for screens and emails",
    payout: "Receiving rewards",
    payoutBank: "Receive by bank transfer",
    payoutNone: "Don't receive rewards",
    invoice: "Japanese invoice registration number (if you have one: T + 13 digits)",
    marketing: "Send me news by email",
    save: "Save",
    code: "Your referral code: ",
    bankTitle: "Payout account",
    bankLead: "Payouts are currently made to a bank account in Japan. Enter the details of your Japanese bank account.",
    registered: "Registered: account number ending in",
    bankCode: "Bank code (4 digits)",
    branchCode: "Branch code (3 digits)",
    accountType: "Account type",
    ordinary: "Ordinary (futsu)",
    checking: "Checking (toza)",
    accountNumber: "Account number (7 digits)",
    holder: "Account holder name (katakana)",
    change: "Change payout account",
    add: "Add payout account",
    bankNote: "Your account details are stored encrypted and only the last 4 digits are shown. If they change, we send a notice to your registered email.",
    account: "Account",
    logout: "Log out",
    withdrawSummary: "Closing your account",
    withdrawNote: "After you close your account you can no longer register new referrals. Confirmed rewards that have not been paid yet will be paid on the next payment date.",
    withdrawCheck: "I want to close my account",
    withdraw: "Close account",
  },
} satisfies Record<Locale, unknown>;

export default async function MySettings({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const p = await requirePartner();
  const params = await searchParams;
  const t = copy[p.locale];

  return (
    <PartnerShell
      partner={p}
      current="/my/settings/"
      title={t.title}
      description={t.description}
    >
      <Notice params={params} locale={p.locale} />

      <div className="settings-grid">
        <section className="card profile-panel">
          <h2>{t.profile}</h2>
          <form action="/api/me/" method="post" className="stack">
            <input type="hidden" name="_method" value="PATCH" />
            <label>
              {t.name}
              <input name="name" defaultValue={p.name} required />
            </label>
            <label>
              {t.company}
              <input name="company" defaultValue={p.company ?? ""} />
            </label>
            <label>
              {t.email}
              <input value={p.email} disabled />
            </label>
            <label>
              {t.phone}
              <input name="phone" type="tel" defaultValue={p.phone ?? ""} />
            </label>
            <label>
              {t.language}
              <select name="locale" defaultValue={p.locale}>
                <option value="ja">日本語</option>
                <option value="en">English</option>
              </select>
            </label>
            <label>
              {t.payout}
              <select name="payout_method" defaultValue={p.payout_method}>
                <option value="bank">{t.payoutBank}</option>
                <option value="none">{t.payoutNone}</option>
              </select>
            </label>
            <label>
              {t.invoice}
              <input
                name="invoice_number"
                defaultValue={p.invoice_number ?? ""}
                placeholder="T1234567890123"
              />
            </label>
            <label className="check">
              <input
                type="checkbox"
                name="marketing"
                defaultChecked={p.marketing_opt_in}
              />{" "}
              {t.marketing}
            </label>
            <button type="submit">{t.save}</button>
          </form>
          <p className="label">
            {t.code}
            <code>{p.referral_code}</code>
          </p>
        </section>

        <section id="bank" className="card bank-panel">
          <p className="eyebrow">PAYMENT DETAILS</p>
          <h2>{t.bankTitle}</h2>
          {t.bankLead && <p className="label">{t.bankLead}</p>}
          {p.bank_last4 && (
            <p>
              {t.registered} <strong>{p.bank_last4}</strong>
            </p>
          )}
          <form action="/api/me/bank/" method="post" className="stack">
            <label>
              {t.bankCode}
              <input
                name="bank_code"
                inputMode="numeric"
                pattern="\d{4}"
                required
              />
            </label>
            <label>
              {t.branchCode}
              <input
                name="branch_code"
                inputMode="numeric"
                pattern="\d{3}"
                required
              />
            </label>
            <label>
              {t.accountType}
              <select name="account_type" defaultValue="ordinary">
                <option value="ordinary">{t.ordinary}</option>
                <option value="checking">{t.checking}</option>
              </select>
            </label>
            <label>
              {t.accountNumber}
              <input
                name="account_number"
                inputMode="numeric"
                pattern="\d{7}"
                required
              />
            </label>
            <label>
              {t.holder}
              <input name="holder_kana" required />
            </label>
            <button type="submit">
              {p.bank_last4 ? t.change : t.add}
            </button>
          </form>
          <p className="label">{t.bankNote}</p>
        </section>

        <section className="card account-panel">
          <h2>{t.account}</h2>
          <form action="/api/logout/" method="post">
            <button type="submit" className="secondary">
              {t.logout}
            </button>
          </form>
          <details className="account-withdraw">
            <summary>{t.withdrawSummary}</summary>
            <form action="/api/me/" method="post" className="stack">
              <input type="hidden" name="_method" value="DELETE" />
              <p className="label">{t.withdrawNote}</p>
              <label className="check">
                <input type="checkbox" required /> {t.withdrawCheck}
              </label>
              <button type="submit" className="danger">
                {t.withdraw}
              </button>
            </form>
          </details>
        </section>
      </div>
    </PartnerShell>
  );
}
