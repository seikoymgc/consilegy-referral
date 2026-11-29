import Link from "next/link";
import { requirePartner } from "@/lib/auth";
import { getSummary } from "@/lib/queries";
import { date, money, type Locale } from "@/lib/i18n";
import { EmptyState, PartnerShell } from "@/components/PartnerShell";

export const instant = false;

const copy = {
  ja: {
    title: (n: string) => `${n} さん、こんにちは。`,
    description: "紹介の状況と、つながりから生まれた成果を確認できます。",
    refer: "製品を紹介する",
    overviewAria: "報酬の概要",
    total: "累計の確定報酬",
    carry: "繰り越し中",
    breakdown: "報酬の内訳を見る ↗",
    nextPayment: "次回のお支払い",
    none: "予定はありません",
    scheduled: (m: string) => `${m} 分のお支払いを予定しています。`,
    rule: "確定した報酬が合計5,000円以上の月に、翌月末のお支払いを予定します。",
    checkBank: "振込先を確認する ↗",
    statusAria: "紹介の状況",
    referred: "紹介した件数",
    inProgress: "商談中",
    paying: "有料契約中",
    unit: "件",
    bankTitle: "報酬を受け取る準備をしましょう",
    bankBody: "確定した報酬があります。お支払いに向けて振込先を登録してください。",
    bankButton: "振込先を登録する ↗",
    nextStep: "次の一歩",
    first: "はじめての紹介を送ってみる",
    nextOne: "次の紹介先に、合いそうな製品を探す",
    editions: "4つのエディションから選んで、紹介文やリンクを取り出せます。",
    checkReferrals: "紹介案件の進み具合を確認する",
    checkReferralsBody: "受理から商談、契約までの状況を確認できます。",
    byProduct: "製品ごとの内訳",
    emptyTitle: "最初のつながりを、ここから。",
    emptyBody: "紹介した案件と確定した報酬が、ここに表示されます。",
    kit: "紹介キットを見る ↗",
    product: "製品",
    count: "紹介件数",
    reward: "確定報酬",
    countCell: (n: number) => `${n}件`,
    updated: "最終更新：",
  },
  en: {
    title: (n: string) => `Hi ${n}.`,
    description: "See how your referrals are going and what your connections have earned.",
    refer: "Refer a product",
    overviewAria: "Reward summary",
    total: "Total confirmed rewards",
    carry: "Carried over",
    breakdown: "See reward details ↗",
    nextPayment: "Next payment",
    none: "Nothing scheduled",
    scheduled: (m: string) => `Payment for ${m} is scheduled.`,
    rule: "When your confirmed rewards total ¥5,000 or more in a month, we pay at the end of the following month.",
    checkBank: "Check payout account ↗",
    statusAria: "Referral status",
    referred: "Referrals",
    inProgress: "In conversation",
    paying: "Paying customers",
    unit: "",
    bankTitle: "Get ready to receive your reward",
    bankBody: "You have confirmed rewards. Please add your payout account so we can pay you.",
    bankButton: "Add payout account ↗",
    nextStep: "Next step",
    first: "Send your first referral",
    nextOne: "Find a product that fits your next contact",
    editions: "Choose from four editions and copy the message and link.",
    checkReferrals: "Check how your referrals are going",
    checkReferralsBody: "Follow each one from acceptance to meeting to contract.",
    byProduct: "By product",
    emptyTitle: "Your first connection starts here.",
    emptyBody: "Your referrals and confirmed rewards will show up here.",
    kit: "Open your referral kit ↗",
    product: "Product",
    count: "Referrals",
    reward: "Confirmed rewards",
    countCell: (n: number) => `${n}`,
    updated: "Last updated: ",
  },
} satisfies Record<Locale, unknown>;

export default async function MyHome() {
  const p = await requirePartner();
  const s = await getSummary(p.id);
  const t = copy[p.locale];
  const yen = (n: number) => money(p.locale, n);
  const needsBank =
    p.payout_method === "bank" && !p.bank_last4 && s.confirmedTotal > 0;
  return (
    <PartnerShell
      partner={p}
      current="/my/"
      title={t.title(p.name)}
      description={t.description}
      action={
        <Link href="/my/products/" className="button action-primary primary-referral-button">
          {t.refer} <span aria-hidden="true">↗</span>
        </Link>
      }
    >
      <section className="dashboard-overview" aria-label={t.overviewAria}>
        <div className="earnings-card">
          <p className="eyebrow">YOUR CONNECTIONS, YOUR REWARDS</p>
          <p className="metric-label">{t.total}</p>
          <p className="earnings-value">{yen(s.confirmedTotal)}</p>
          <div className="earnings-bottom">
            <span>
              {t.carry} <strong>{yen(s.carryOver)}</strong>
            </span>
            <Link href="/my/rewards/">{t.breakdown}</Link>
          </div>
        </div>
        <div className="next-payment-card">
          <p className="eyebrow">NEXT PAYMENT</p>
          <h2>{t.nextPayment}</h2>
          <p className="payment-amount">
            {s.nextPayout ? yen(s.nextPayout.amount) : t.none}
          </p>
          <p>
            {s.nextPayout
              ? t.scheduled(s.nextPayout.month.slice(0, 7))
              : t.rule}
          </p>
          <Link href="/my/settings/">{t.checkBank}</Link>
        </div>
      </section>
      <section className="workspace-metrics" aria-label={t.statusAria}>
        <Stat label={t.referred} value={s.referralCount} unit={t.unit} />
        <Stat label={t.inProgress} value={s.inProgress} unit={t.unit} />
        <Stat label={t.paying} value={s.paying} unit={t.unit} />
      </section>
      {needsBank && (
        <div className="workspace-callout">
          <div>
            <strong>{t.bankTitle}</strong>
            <p>{t.bankBody}</p>
          </div>
          <Link href="/my/settings/#bank" className="button">
            {t.bankButton}
          </Link>
        </div>
      )}
      <div className="dashboard-columns">
        <section className="card">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">NEXT STEP</p>
              <h2>{t.nextStep}</h2>
            </div>
            <span className="panel-mark" aria-hidden="true">
              ↗
            </span>
          </div>
          <div className="next-actions">
            <Link href="/my/products/">
              <span className="action-number">01</span>
              <div>
                <strong>
                  {s.referralCount === 0 ? t.first : t.nextOne}
                </strong>
                <p>{t.editions}</p>
              </div>
              <span aria-hidden="true">↗</span>
            </Link>
            <Link href="/my/referrals/">
              <span className="action-number">02</span>
              <div>
                <strong>{t.checkReferrals}</strong>
                <p>{t.checkReferralsBody}</p>
              </div>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
        <section className="card">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">BY PRODUCT</p>
              <h2>{t.byProduct}</h2>
            </div>
          </div>
          {s.byProduct.length === 0 ? (
            <EmptyState
              title={t.emptyTitle}
              description={t.emptyBody}
              action={
                <Link href="/my/products/" className="text-link">
                  {t.kit}
                </Link>
              }
            />
          ) : (
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>{t.product}</th>
                    <th>{t.count}</th>
                    <th>{t.reward}</th>
                  </tr>
                </thead>
                <tbody>
                  {s.byProduct.map((b) => (
                    <tr key={b.slug}>
                      <td>{b.name}</td>
                      <td>{t.countCell(b.count)}</td>
                      <td className="amount-cell">{yen(b.reward)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      <p className="workspace-updated">
        {t.updated}
        {date(p.locale, new Date())}
      </p>
    </PartnerShell>
  );
}
function Stat({
  label,
  value,
  unit,
}: {
  label: string;
  value: number;
  unit: string;
}) {
  return (
    <div className="workspace-stat">
      <p>{label}</p>
      <strong>
        {value}
        <span>{unit}</span>
      </strong>
    </div>
  );
}
