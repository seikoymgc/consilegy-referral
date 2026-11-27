import type { ProductCard } from "./queries";
import type { Locale } from "./i18n";

export const REVENUE_EDITION_ORDER = [
  "b2b",
  "contractor",
  "reseller",
  "b2c",
] as const;
export type RevenueEdition = (typeof REVENUE_EDITION_ORDER)[number];

export const REVENUE_EDITIONS = {
  b2b: {
    name: "Revenue CRM — 法人営業",
    label: "法人営業版",
    audience: "B2B・法人営業向け",
    scene: "「案件の管理、エクセルで限界」と聞いたら。",
    description:
      "見込み客から商談・受注までをひとつに。案件の進捗やフォローを管理したい会社に。",
    fit: "見込み客・商談・受注をまとめて管理したい法人営業の組織。担当者ごとのフォローや案件の進捗を見えるようにしたい会社に。",
    url: "https://consilegy.com/crm/",
  },
  contractor: {
    name: "Revenue CRM — 受託開発",
    label: "受託開発版",
    audience: "B2B・支援会社・制作会社向け",
    scene: "「次の案件、いつから着手できるか読めない」と聞いたら。",
    description:
      "案件・見積・稼働・納品をひとつに。着手できる時期や、受注後の工程まで見通したい会社に。",
    fit: "案件や見積、メンバーの稼働、納品までをまとめたい受託開発・制作・支援会社。見積前に着手時期を確かめたい方に。",
    url: "https://consilegy.com/crm/contractor/",
  },
  reseller: {
    name: "Revenue CRM — 代理店",
    label: "代理店版",
    audience: "B2B・SaaSリセラー向け",
    scene: "「契約の更新、うっかり漏れそう」と聞いたら。",
    description:
      "顧客の契約・更新・継続収益をひとつに。更新の抜け漏れや解約リスクを早めにつかみたい代理店に。",
    fit: "SaaSやライセンスを販売する代理店・リセラー。顧客ごとの契約更新や継続収益を管理し、追加提案や更新対応を整えたい会社に。",
    url: "https://consilegy.com/crm/reseller/",
  },
  b2c: {
    name: "Revenue CRM — スクール",
    label: "スクール版",
    audience: "B2C・教室・スクール向け",
    scene: "「生徒の管理と月謝の集金が大変」と聞いたら。",
    description:
      "生徒の在籍・レッスン・月謝をひとつに。生徒への連絡や教室運営を整えたいスクールに。",
    fit: "生徒の在籍・休会・退会、レッスン記録、月謝をまとめて管理したい教室・スクール。講師間の引き継ぎや、生徒への連絡を整えたい方に。",
    url: "https://consilegy.com/crm/school/",
  },
} as const;

// 英語版（/en/ の画面と、言語が英語の紹介者のマイページ）。URLは consilegy.com の英語ページ
export const REVENUE_EDITIONS_EN: Record<RevenueEdition, { name: string; label: string; audience: string; scene: string; description: string; fit: string; url: string }> = {
  b2b: {
    name: "Revenue CRM for B2B Sales",
    label: "B2B Sales edition",
    audience: "For B2B sales teams",
    scene: "When you hear \"Our deals have outgrown the spreadsheet.\"",
    description:
      "Leads, deals and closed business in one place. For companies that want to manage deal progress and follow-ups.",
    fit: "B2B sales teams that want to manage leads, deals and closed business together, and see each rep's follow-ups and deal progress.",
    url: "https://consilegy.com/en/crm/",
  },
  contractor: {
    name: "Revenue CRM for Development & Production",
    label: "Development & Production edition",
    audience: "For agencies, studios and service firms",
    scene: "When you hear \"We can't tell when we can start the next project.\"",
    description:
      "Projects, estimates, team capacity and delivery in one place. For companies that want to see when they can start and what happens after the deal is won.",
    fit: "Development, production and service firms that want to bring projects, estimates, team capacity and delivery together, and check start dates before they quote.",
    url: "https://consilegy.com/en/crm/contractor/",
  },
  reseller: {
    name: "Revenue CRM for SaaS Resellers",
    label: "SaaS Reseller edition",
    audience: "For SaaS and license resellers",
    scene: "When you hear \"We're going to miss a renewal one of these days.\"",
    description:
      "Customer contracts, renewals and recurring revenue in one place. For resellers that want to catch missed renewals and churn risk early.",
    fit: "Resellers of SaaS or licenses that want to track each customer's renewals and recurring revenue, and plan upsells and renewal follow-ups.",
    url: "https://consilegy.com/en/crm/reseller/",
  },
  b2c: {
    name: "Revenue CRM for Schools",
    label: "Schools edition",
    audience: "For schools and classes",
    scene: "When you hear \"Managing students and collecting tuition is exhausting.\"",
    description:
      "Student enrollment, lessons and monthly tuition in one place. For schools that want to organize student communication and day-to-day operations.",
    fit: "Classes and schools that want to manage enrollment, breaks and withdrawals, lesson records and monthly tuition together, and smooth handovers between teachers and communication with students.",
    url: "https://consilegy.com/en/crm/school/",
  },
};

function isRevenueEdition(value?: string | null): value is RevenueEdition {
  return REVENUE_EDITION_ORDER.some((edition) => edition === value);
}

export function revenueEdition(value?: string | null): RevenueEdition {
  return isRevenueEdition(value) ? value : "b2b";
}

// Editions share the existing product ID and reward rules so previous referrals,
// signed product events and payment attribution continue to work.
export function productOffers(products: ProductCard[], locale: Locale = "ja") {
  return products.flatMap((product) => {
    if (product.slug !== "revenue-crm") {
      return [
        {
          ...product,
          key: product.id,
          edition: undefined as RevenueEdition | undefined,
          audience: "",
          scene: "",
        },
      ];
    }
    const info = locale === "en" ? REVENUE_EDITIONS_EN : REVENUE_EDITIONS;
    return REVENUE_EDITION_ORDER.map((edition) => ({
      ...product,
      key: `${product.id}-${edition}`,
      edition,
      name: info[edition].name as string,
      audience: info[edition].audience as string,
      scene: info[edition].scene as string,
      fit_summary: info[edition].description as string,
    }));
  });
}

export function productKitPath(slug: string, edition?: RevenueEdition) {
  const params = new URLSearchParams({ product: slug });
  if (edition) params.set("edition", edition);
  return `/my/products/?${params}`;
}

export function editionKit(edition: RevenueEdition, link: string, locale: Locale = "ja") {
  if (locale === "en") return editionKitEn(edition, link);
  const info = REVENUE_EDITIONS[edition];
  const materials: { title: string; url: string }[] = [
    { title: `${info.label}の機能・料金を見る`, url: info.url },
  ];
  if (edition === "b2c") {
    materials.push({
      title: "スクール版の紹介資料",
      url: "https://consilegy.com/crm/school/download/",
    });
  }
  return {
    tagline: `${info.description}\n${link}`,
    forward_message: `お仕事に合いそうなサービスがあったので、ご紹介します。\n\nRevenue CRMの${info.label}です。${info.description}\n\n詳しくはこちらをご覧ください。\n${link}`,
    fit: info.fit,
    pricing:
      edition === "b2c"
        ? "在籍中の生徒数に応じたプランです。料金と無料トライアルの詳細は、スクール版の公式ページでご確認ください。"
        : `${info.label}の料金と無料トライアルの詳細は、公式ページでご確認ください。`,
    materials,
    screens: [] as { title: string; url: string }[],
    faq: [{ q: `どんな方に${info.label}が合いますか？`, a: info.fit }],
  };
}

export function editionDestination(
  slug: string,
  destination: string,
  edition?: string | null,
  lang?: string | null,
) {
  if (slug !== "revenue-crm" || !isRevenueEdition(edition)) return destination;
  const url = new URL(destination);
  const sharedDemos =
    url.origin === "https://crm.consilegy.com" &&
    /^\/demos\/?$/.test(url.pathname);
  // Respect custom operator destinations; split the official pages/demo picker.
  if (url.origin !== "https://consilegy.com" && !sharedDemos)
    return destination;
  url.hostname = "consilegy.com";
  // 英語の紹介キットのリンク（?lang=en）は consilegy.com の英語ページへ
  url.pathname = new URL((lang === "en" ? REVENUE_EDITIONS_EN : REVENUE_EDITIONS)[edition].url).pathname;
  url.hash = "";
  return url.toString();
}

function editionKitEn(edition: RevenueEdition, link: string) {
  const info = REVENUE_EDITIONS_EN[edition];
  return {
    tagline: `${info.description}\n${link}`,
    forward_message: `I came across a service that might fit your work, so I wanted to share it.\n\nIt's the ${info.label} of Revenue CRM. ${info.description}\n\nYou can find the details here:\n${link}`,
    fit: info.fit,
    pricing: `Pricing and the free trial for the ${info.label} are on the official page.`,
    materials: [{ title: `Features and pricing of the ${info.label}`, url: info.url }],
    screens: [] as { title: string; url: string }[],
    faq: [{ q: `Who is the ${info.label} a good fit for?`, a: info.fit }],
  };
}
