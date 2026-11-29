import { requirePartner } from "@/lib/auth";
import { listCommissions, listPayouts } from "@/lib/queries";
import { date, messages, money, type Locale } from "@/lib/i18n";
import {
  EmptyState,
  PartnerShell,
  StatusBadge,
} from "@/components/PartnerShell";

export const instant = false;

const copy = {
  ja: {
    title: "報酬・支払い",
    description: "つながりから生まれた報酬と、お支払いの履歴を確認できます。",
    overviewAria: "報酬の概要",
    total: "累計の確定報酬",
    totalNote: "お支払い済みの報酬を含みます",
    carry: "繰り越し中",
    carryNote: "次回以降のお支払い対象",
    scheduled: "支払予定の合計",
    scheduledNote: "お支払い予定として計上済み",
    guideTitle: "合計5,000円以上の月に、まとめてお振込み。",
    guideBody: "月末締め・翌月末払い。5,000円未満の場合は翌月以降に繰り越します。",
    offset: (a: string) => `取り消された報酬 ${a} は、次回以降の報酬と相殺します。`,
    none: "「報酬を受け取らない」を選んでいるため、お支払いは作られません。",
    details: "報酬明細",
    count: (n: number) => `${n}件`,
    detailsEmptyTitle: "報酬の記録は、これから。",
    detailsEmptyBody: "紹介先の有料契約と入金が確認されると、報酬の明細がここに表示されます。",
    detailsTh: ["確定日", "製品", "紹介先", "種類", "金額", "状態"],
    history: "支払履歴",
    historyEmptyTitle: "お支払いの履歴はありません。",
    historyEmptyBody: "お支払いの状況と、振込後の支払通知書をここで確認できます。",
    historyTh: ["対象月", "支払日", "金額", "状態", "支払通知書"],
    paid: "振込済み",
    planned: "お支払い予定",
    pdf: "通知書 PDF ↗",
  },
  en: {
    title: "Rewards",
    description: "See the rewards your connections have earned and your payment history.",
    overviewAria: "Reward summary",
    total: "Total confirmed rewards",
    totalNote: "Includes rewards already paid",
    carry: "Carried over",
    carryNote: "To be paid in a future month",
    scheduled: "Scheduled payments",
    scheduledNote: "Already set up for payment",
    guideTitle: "Paid by transfer in any month your total reaches ¥5,000.",
    guideBody: "Closed at month end, paid at the end of the following month. Amounts under ¥5,000 carry over to later months.",
    offset: (a: string) => `Cancelled rewards of ${a} will be offset against your future rewards.`,
    none: "You chose not to receive rewards, so no payments are created.",
    details: "Reward details",
    count: (n: number) => `${n}`,
    detailsEmptyTitle: "No rewards yet.",
    detailsEmptyBody: "Once a referred company has a paid contract and we receive payment, reward details appear here.",
    detailsTh: ["Confirmed", "Product", "Company", "Type", "Amount", "Status"],
    history: "Payment history",
    historyEmptyTitle: "No payments yet.",
    historyEmptyBody: "Your payment status and payment statements will appear here after each transfer.",
    historyTh: ["Month", "Paid on", "Amount", "Status", "Statement"],
    paid: "Paid",
    planned: "Scheduled",
    pdf: "Statement PDF (Japanese) ↗",
  },
} satisfies Record<Locale, unknown>;

export default async function MyRewards() {
  const p = await requirePartner();
  const t = copy[p.locale];
  const m = messages(p.locale);
  const yen = (n: number) => money(p.locale, n);
  const ymd = (d: string | null) => date(p.locale, d);
  const [comms, payouts] = await Promise.all([
    listCommissions(p.id),
    listPayouts(p.id),
  ]);
  const unpaid = comms
    .filter((c) => c.status === "confirmed")
    .reduce((s, c) => s + c.amount, 0);
  const scheduled = payouts
    .filter((x) => x.status !== "paid")
    .reduce((s, x) => s + x.amount, 0);
  const balance = unpaid - scheduled;
  const carry = Math.max(balance, 0);
  const total = comms
    .filter((c) => ["confirmed", "paid"].includes(c.status))
    .reduce((s, c) => s + c.amount, 0);
  return (
    <PartnerShell
      partner={p}
      current="/my/rewards/"
      title={t.title}
      description={t.description}
    >
      <section className="reward-summary" aria-label={t.overviewAria}>
        <div className="reward-summary-primary">
          <p>{t.total}</p>
          <strong>{yen(total)}</strong>
          <span>{t.totalNote}</span>
        </div>
        <div>
          <p>{t.carry}</p>
          <strong>{yen(carry)}</strong>
          <span>{t.carryNote}</span>
        </div>
        <div>
          <p>{t.scheduled}</p>
          <strong>{yen(scheduled)}</strong>
          <span>{t.scheduledNote}</span>
        </div>
      </section>
      <div className="payment-guide">
        <span aria-hidden="true">¥</span>
        <div>
          <strong>{t.guideTitle}</strong>
          <p>{t.guideBody}</p>
          {balance < 0 && <p>{t.offset(yen(-balance))}</p>}
          {p.payout_method === "none" && <p>{t.none}</p>}
        </div>
      </div>
      <section className="card">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">REWARD DETAILS</p>
            <h2>{t.details}</h2>
          </div>
          <span className="record-count">{t.count(comms.length)}</span>
        </div>
        {comms.length === 0 ? (
          <EmptyState
            title={t.detailsEmptyTitle}
            description={t.detailsEmptyBody}
          />
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {t.detailsTh.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comms.map((c) => (
                  <tr key={c.id}>
                    <td className="date-cell">
                      {ymd(c.confirmed_at ?? c.created_at)}
                    </td>
                    <td>{c.product_name}</td>
                    <td>{c.company_name}</td>
                    <td>{m.kind[c.kind] ?? c.kind}</td>
                    <td className="amount-cell">{yen(c.amount)}</td>
                    <td>
                      <StatusBadge status={c.status}>
                        {m.commissionStatus[c.status] ?? c.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="card">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">PAYMENT HISTORY</p>
            <h2>{t.history}</h2>
          </div>
          <span className="record-count">{t.count(payouts.length)}</span>
        </div>
        {payouts.length === 0 ? (
          <EmptyState
            title={t.historyEmptyTitle}
            description={t.historyEmptyBody}
          />
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {t.historyTh.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payouts.map((x) => (
                  <tr key={x.id}>
                    <td className="date-cell">{x.month.slice(0, 7)}</td>
                    <td className="date-cell">{ymd(x.paid_on)}</td>
                    <td className="amount-cell">{yen(x.amount)}</td>
                    <td>
                      <StatusBadge status={x.status}>
                        {x.status === "paid" ? t.paid : t.planned}
                      </StatusBadge>
                    </td>
                    <td>
                      {x.status === "paid" ? (
                        <a
                          className="statement-link"
                          href={`/api/payouts/${x.id}/statement/`}
                        >
                          {t.pdf}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PartnerShell>
  );
}
