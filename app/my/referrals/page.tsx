import {
  PartnerShell,
  EmptyState,
  StatusBadge,
} from "@/components/PartnerShell";
import Link from "next/link";
import { requirePartner } from "@/lib/auth";
import { listProducts, listReferrals } from "@/lib/queries";
import { addBusinessDays, addMonths } from "@/lib/referrals";
import { date, messages, money, type Locale } from "@/lib/i18n";
import { Notice } from "@/components/Header";

export const instant = false;

const copy = {
  ja: {
    pending: "受理の結果",
    accepted: "初回商談",
    confirmed: "有料契約",
    paying: "報酬期間",
    until: (label: string, d: string) => `${label}：${d}まで`,
    title: "紹介案件",
    description: "紹介先の状況と次の期限を、ひと目で確認できます。",
    register: "紹介先を登録する",
    all: "すべて",
    listTitle: "紹介した案件",
    count: (n: number) => `${n}件`,
    emptyTitle: "最初の紹介を、ここから。",
    emptyBody: "紹介先を登録すると、進捗や報酬がこの一覧に表示されます。",
    kit: "紹介キットを見る ↗",
    th: ["製品", "会社名", "登録日", "状況", "次の期限", "確定した報酬"],
    link: "リンク",
    newTitle: "紹介先を登録",
    newLead: "紹介先の同意を得てから、分かる範囲でご入力ください。",
    product: "製品",
    company: "会社名",
    contactName: "ご担当者のお名前",
    contactTitle: "役職",
    contactInfo: "連絡先（メールアドレスまたは電話番号）",
    contactInfoNote: "「山口から直接連絡」を選ぶ場合だけ必要です。それ以外は空欄で構いません。",
    method: "つなぎ方",
    note: "状況メモ",
    consent: "紹介先から、Consilegyに連絡先を伝える同意をもらっています",
    submit: "登録する",
    after: "登録すると、3営業日以内に「受理／既存接点あり／対象外」をお知らせします。",
  },
  en: {
    pending: "Acceptance result",
    accepted: "First meeting",
    confirmed: "Paid contract",
    paying: "Reward period",
    until: (label: string, d: string) => `${label}: by ${d}`,
    title: "Referrals",
    description: "See where each referral stands and what the next deadline is.",
    register: "Register a referral",
    all: "All",
    listTitle: "Your referrals",
    count: (n: number) => `${n}`,
    emptyTitle: "Your first referral starts here.",
    emptyBody: "Once you register a referral, its progress and rewards appear in this list.",
    kit: "Open your referral kit ↗",
    th: ["Product", "Company", "Registered", "Status", "Next deadline", "Confirmed rewards"],
    link: "Link",
    newTitle: "Register a referral",
    newLead: "Please get their consent first, then fill in what you know.",
    product: "Product",
    company: "Company name",
    contactName: "Contact person",
    contactTitle: "Job title",
    contactInfo: "Contact details (email or phone)",
    contactInfoNote: "Only needed if Consilegy is to contact them directly. Otherwise you can leave it blank.",
    method: "How you'll connect us",
    note: "Notes",
    consent: "The company agreed that I can share their contact details with Consilegy",
    submit: "Register",
    after: "Within 3 business days (Japan) we'll let you know whether it is accepted, already in contact, or not eligible.",
  },
} satisfies Record<Locale, unknown>;

function nextDeadline(locale: Locale, r: {
  status: string;
  created_at: string;
  accepted_at: string | null;
  confirmed_at: string | null;
  reward_period_end: string | null;
}) {
  const t = copy[locale];
  const d = (x: Date | string) => date(locale, x);
  if (r.status === "pending")
    return t.until(t.pending, d(addBusinessDays(new Date(r.created_at), 3)));
  if (r.status === "accepted" && r.accepted_at)
    return t.until(t.accepted, d(new Date(new Date(r.accepted_at).getTime() + 90 * 86400000)));
  if (r.status === "confirmed" && r.confirmed_at)
    return t.until(t.confirmed, d(addMonths(new Date(r.confirmed_at), 12)));
  if (r.status === "paying" && r.reward_period_end)
    return t.until(t.paying, d(r.reward_period_end));
  return "—";
}

export default async function MyReferrals({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; error?: string; saved?: string }>;
}) {
  const p = await requirePartner();
  const params = await searchParams;
  const [products, refs] = await Promise.all([
    listProducts(),
    listReferrals(p.id, params.product),
  ]);
  const publicProducts = products.filter((x) => x.status === "public");
  const t = copy[p.locale];
  const m = messages(p.locale);

  return (
    <PartnerShell
      partner={p}
      current="/my/referrals/"
      title={t.title}
      description={t.description}
      action={
        <Link href="#new-referral" className="button action-primary">
          {t.register} <span aria-hidden="true">＋</span>
        </Link>
      }
    >
      <Notice params={params} locale={p.locale} />

      <nav className="tabs">
        <Link
          href="/my/referrals/"
          aria-current={!params.product ? "page" : undefined}
        >
          {t.all}
        </Link>
        {products.map((x) => (
          <Link
            key={x.slug}
            href={`/my/referrals/?product=${x.slug}`}
            aria-current={params.product === x.slug ? "page" : undefined}
          >
            {x.name}
          </Link>
        ))}
      </nav>

      <section className="card referral-list-panel">
        <div className="panel-heading">
          <h2>{t.listTitle}</h2>
          <span className="record-count">{t.count(refs.length)}</span>
        </div>
        {refs.length === 0 ? (
          <EmptyState
            title={t.emptyTitle}
            description={t.emptyBody}
            action={
              <Link href="/my/products/" className="button secondary">
                {t.kit}
              </Link>
            }
          />
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {t.th.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {refs.map((r) => (
                  <tr key={r.id}>
                    <td>{r.product.name}</td>
                    <td>
                      {r.company_name}
                      {r.channel === "link" && (
                        <span className="badge">{t.link}</span>
                      )}
                    </td>
                    <td>{date(p.locale, r.created_at)}</td>
                    <td>
                      <StatusBadge status={r.status}>
                        {m.status[r.status] ?? r.status}
                      </StatusBadge>
                    </td>
                    <td>{nextDeadline(p.locale, r)}</td>
                    <td className="amount-cell">{money(p.locale, r.reward_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section id="new-referral" className="card new-referral-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">NEW CONNECTION</p>
            <h2>{t.newTitle}</h2>
          </div>
          <span className="panel-mark" aria-hidden="true">
            ＋
          </span>
        </div>
        <p className="panel-description">{t.newLead}</p>
        <form
          action="/api/referrals/"
          method="post"
          className="stack referral-form"
        >
          <label>
            {t.product}
            <select
              name="product"
              required
              defaultValue={params.product ?? publicProducts[0]?.slug}
            >
              {publicProducts.map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t.company}
            <input name="company_name" required />
          </label>
          <label>
            {t.contactName}
            <input name="contact_name" />
          </label>
          <label>
            {t.contactTitle}
            <input name="contact_title" />
          </label>
          <label>
            {t.contactInfo}
            <input name="contact_info" />
            <span className="label">{t.contactInfoNote}</span>
          </label>
          <label>
            {t.method}
            <select name="connection_method" defaultValue="introduce">
              {Object.entries(m.connection).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t.note}
            <textarea name="note" rows={3} />
          </label>
          <label className="check">
            <input type="checkbox" name="consent" required />{" "}
            {t.consent}
          </label>
          <button type="submit" className="action-primary">{t.submit}</button>
        </form>
        <p className="label">{t.after}</p>
      </section>
    </PartnerShell>
  );
}
