import { CopyButton } from "@/components/CopyButton";
import { PartnerShell } from "@/components/PartnerShell";
import Link from "next/link";
import { requirePartner } from "@/lib/auth";
import { getKit, listProducts } from "@/lib/queries";

import {
  productOffers,
  productKitPath,
  revenueEdition,
} from "@/lib/product-editions";

import type { Locale } from "@/lib/i18n";

export const instant = false;

const copy = {
  ja: {
    disclosure:
      "なお、私はConsilegy合同会社の紹介パートナー制度に登録しており、ご契約に至った場合は同社から紹介料を受け取ります。ご判断の材料としてお伝えしておきます。",
    title: "紹介する",
    description: "紹介先の仕事に合うエディションを選んで、紹介文とリンクを取り出せます。",
    pickerAria: "紹介するエディション",
    kit: "紹介キット",
    preparing: "（準備中）",
    unavailable: "この製品は今は紹介できません。",
    yourLink: "あなたの紹介リンク",
    copyLink: "リンクをコピー",
    linkNote: "このリンクから申し込まれると、30日間あなたの紹介として記録されます。",
    tagline: "一言紹介文",
    message: "そのまま送れる、紹介メッセージ",
    copyMessage: "紹介文をコピー",
    fitSchool: "合う教室・スクール",
    fitCompany: "合う会社",
    pricing: "料金の要点",
    materials: "資料・画面",
    faq: "質問への答え方",
    disclosureTitle: "紹介料について伝えるときに",
    disclosureLabel: "開示文のひな形（全製品共通）",
    copyDisclosure: "開示文をコピー",
  },
  en: {
    disclosure:
      "For transparency: I am registered with Consilegy LLC's referral partner program, and I will receive a referral fee from them if you sign up. I wanted you to know as you make your decision.",
    title: "Refer",
    description: "Choose the edition that fits their work, then copy the message and your link.",
    pickerAria: "Edition to refer",
    kit: "Referral kit",
    preparing: " (coming soon)",
    unavailable: "This product cannot be referred right now.",
    yourLink: "Your referral link",
    copyLink: "Copy link",
    linkNote: "Sign-ups through this link are recorded as your referral for 30 days.",
    tagline: "One-line introduction",
    message: "A message you can send as is",
    copyMessage: "Copy message",
    fitSchool: "Schools it fits",
    fitCompany: "Companies it fits",
    pricing: "Pricing at a glance",
    materials: "Materials",
    faq: "How to answer questions",
    disclosureTitle: "When you mention the referral fee",
    disclosureLabel: "Disclosure template (all products)",
    copyDisclosure: "Copy disclosure",
  },
} satisfies Record<Locale, unknown>;

export default async function MyProducts({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; edition?: string }>;
}) {
  const p = await requirePartner();
  const t = copy[p.locale];
  const [{ product, edition }, products] = await Promise.all([
    searchParams,
    listProducts(),
  ]);
  const selected = product ?? products.find((x) => x.status === "public")?.slug;
  const kit = selected
    ? await getKit(p.referral_code, selected, edition, p.locale)
    : null;

  return (
    <PartnerShell
      partner={p}
      current="/my/products/"
      title={t.title}
      description={t.description}
    >
      <nav className="tabs edition-picker" aria-label={t.pickerAria}>
        {productOffers(products, p.locale).map((x) =>
          x.status === "public" ? (
            <Link
              key={x.key}
              href={productKitPath(x.slug, x.edition)}
              aria-current={
                x.slug === selected &&
                (!x.edition || x.edition === revenueEdition(edition))
                  ? "page"
                  : undefined
              }
            >
              <span>{x.name}</span>
              <small>{x.audience || t.kit}</small>
              <span className="edition-picker-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ) : (
            <span key={x.key} className="muted">
              {x.name}
              {t.preparing}
            </span>
          ),
        )}
      </nav>

      {!kit ? (
        <p className="alert error">{t.unavailable}</p>
      ) : (
        <>
          <div className="kit-selected-heading">
            <p className="eyebrow">YOUR REFERRAL KIT</p>
            <h2>{kit.product.name}</h2>
          </div>
          <div className="kit-content-grid">
            <section className="card referral-link-card">
              <h2>{t.yourLink}</h2>
              <div className="referral-link-box">
                <code className="copy">{kit.link}</code>
                <CopyButton locale={p.locale} value={kit.link} label={t.copyLink} />
              </div>
              <p className="label">{t.linkNote}</p>
            </section>

            {kit.tagline && (
              <section className="card">
                <h2>{t.tagline}</h2>
                <p className="pre">{kit.tagline}</p>
              </section>
            )}
            {kit.forward_message && (
              <section className="card message-card">
                <div className="panel-heading">
                  <h2>{t.message}</h2>
                  <CopyButton locale={p.locale}
                    value={kit.forward_message}
                    label={t.copyMessage}
                  />
                </div>
                <p className="pre">{kit.forward_message}</p>
              </section>
            )}
            {kit.fit && (
              <section className="card">
                <h2>
                  {kit.edition === "b2c" ? t.fitSchool : t.fitCompany}
                </h2>
                <p className="pre">{kit.fit}</p>
              </section>
            )}
            {kit.pricing && (
              <section className="card">
                <h2>{t.pricing}</h2>
                <p className="pre">{kit.pricing}</p>
              </section>
            )}
            {(kit.materials.length > 0 || kit.screens.length > 0) && (
              <section className="card">
                <h2>{t.materials}</h2>
                <ul>
                  {[...kit.materials, ...kit.screens].map((m) => (
                    <li key={m.url}>
                      <a href={m.url} target="_blank" rel="noreferrer">
                        {m.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {kit.faq.length > 0 && (
              <section className="card">
                <h2>{t.faq}</h2>
                <dl>
                  {kit.faq.map((f) => (
                    <div key={f.q}>
                      <dt>{f.q}</dt>
                      <dd>{f.a}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            <section className="card disclosure-card">
              <p className="eyebrow">FOR A CLEAR INTRODUCTION</p>
              <h2>{t.disclosureTitle}</h2>
              <p className="label">{t.disclosureLabel}</p>
              <p className="pre">{t.disclosure}</p>
              <CopyButton locale={p.locale} value={t.disclosure} label={t.copyDisclosure} />
            </section>
          </div>
        </>
      )}
    </PartnerShell>
  );
}
