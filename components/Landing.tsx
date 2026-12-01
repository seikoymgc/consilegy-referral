import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { currentPartner } from "@/lib/auth";
import { listProducts } from "@/lib/queries";
import { Header } from "@/components/Header";
import { Analytics } from "@/components/Analytics";
import { productOffers, productKitPath } from "@/lib/product-editions";
import { publicPath, ruleLabel, type Locale } from "@/lib/i18n";
import { landingCopy } from "./landing-copy";

// LP本体。/（日本語）と /en/（英語）で共有する。文言は landing-copy.ts
export async function Landing({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: Promise<{ error?: string; withdrawn?: string }>;
}) {
  await connection(); // 製品の一覧は毎回DBから読む
  const [{ error, withdrawn }, partner, products] = await Promise.all([
    searchParams,
    currentPartner(),
    listProducts(),
  ]);
  const c = landingCopy(locale);
  const login = publicPath(locale, "/login/");

  return (
    <>
      <Analytics />
      <Header partner={partner} locale={locale} />
      <main className="landing">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" /> {c.eyebrow}
            </p>
            <h1>
              {c.h1[0]}
              <br />
              {c.h1[1]}
              <br />
              <span>{c.h1[2]}</span>
            </h1>
            <p className="hero-description">
              {c.heroDescription[0]}
              <br />
              {c.heroDescription[1]}
            </p>
            <div className="actions">
              <a href="#signup" className="button action-primary">
                {c.ctaPrimary} <span aria-hidden="true">↗</span>
              </a>
              <a href="#how-it-works" className="text-link">
                {c.ctaSecondary} <span aria-hidden="true">↓</span>
              </a>
            </div>
            <p className="hero-note">
              {c.heroNote[0]} <span>／</span> {c.heroNote[1]}
            </p>
          </div>
          <div
            className="connection-art"
            role="img"
            aria-label={c.artAria}
          >
            <div className="art-grid" />
            <span className="art-orbit orbit-one" />
            <span className="art-orbit orbit-two" />
            <div className="art-caption">
              A LITTLE INTRODUCTION.
              <br />
              <strong>A NEW POSSIBILITY.</strong>
            </div>
            <svg
              className="connection-lines"
              viewBox="0 0 500 430"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M125 160C125 255 365 155 365 275"
                stroke="#93c5fd"
                strokeWidth="2"
                strokeDasharray="5 7"
              />
              <path
                d="M135 170C135 310 270 340 340 285"
                stroke="#93c5fd"
                strokeWidth="2"
              />
              <path d="m327 282 14 2-5 13" stroke="#93c5fd" strokeWidth="2" />
            </svg>
            <div className="person-card person-you">
              <span className="avatar">
                Y<span>●</span>
              </span>
              <div>
                <small>{c.artYouSmall}</small>
                <strong>{c.artYou}</strong>
              </div>
            </div>
            <div className="intro-message">
              <span className="mail-icon">↗</span>
              <div>
                {c.artMessage[0]}
                <br />
                <strong>{c.artMessage[1]}</strong>
              </div>
            </div>
            <div className="person-card person-friend">
              <span className="avatar friend-avatar">↗</span>
              <div>
                <small>{c.artFriendSmall}</small>
                <strong>{c.artFriend}</strong>
              </div>
            </div>
            <div className="reward-chip">
              <span>✧</span> {c.artReward}
            </div>
            <span className="art-spark spark-two">＋</span>
            <span className="art-bottom">GOOD CONNECTIONS GO A LONG WAY.</span>
          </div>
          {withdrawn && (
            <p className="alert ok">{c.withdrawn}</p>
          )}
        </section>

        <div className="benefit-strip">
          {c.benefits.map(([label, value], i) => (
            <p key={label}>
              <span>0{i + 1}</span> {label} <strong>{value}</strong>
            </p>
          ))}
        </div>

        <section className="promise-section">
          <div>
            <p className="eyebrow">OUR PROMISE</p>
            <h2>
              {c.promiseH2[0]}
              <br />
              {c.promiseH2[1]}
            </h2>
            <p>{c.promiseLead}</p>
            <p className="promise-stat">{c.promiseStat}</p>
            <p className="promise-source">{c.promiseSource}</p>
          </div>
          <ul>
            {c.promises.map((t, i) => (
              <li key={t}>
                <span>0{i + 1}</span>
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section id="products" className="landing-section products-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">OUR PRODUCTS</p>
              <h2>{c.productsH2}</h2>
            </div>
            <p>
              {c.productsLead[0]}
              <br />
              {c.productsLead[1]}
            </p>
          </div>
          <div className="product-grid">
            {productOffers(products, locale).map((p) => (
              <article
                key={p.key}
                className={`product-card ${p.status === "preparing" ? "product-preparing" : ""}`}
              >
                <div className="product-top">
                  <span className="product-icon" aria-hidden="true">
                    ↗
                  </span>
                  <span
                    className={`product-status ${p.status === "public" ? "is-public" : ""}`}
                  >
                    <span />
                    {p.status === "public" ? c.statusPublic : "COMING SOON"}
                  </span>
                </div>
                <h3>{p.name}</h3>
                {p.audience && <p className="product-audience">{p.audience}</p>}
                {p.scene && <p className="product-scene">{p.scene}</p>}
                <p className="product-description">
                  {p.fit_summary ||
                    (p.status === "preparing"
                      ? c.preparingDescription
                      : c.defaultDescription)}
                </p>
                {p.status === "public" && p.rules.length > 0 && (
                  <div className="reward-info">
                    <p className="eyebrow">{c.rewardInfo}</p>
                    <ul>
                      {p.rules.map((r) => (
                        <li key={r.kind}>{ruleLabel(locale, r)}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {p.status === "public" ? (
                  <a
                    className="product-link"
                    href={
                      partner ? productKitPath(p.slug, p.edition) : "#signup"
                    }
                  >
                    {c.productLink} <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <p className="coming-soon">{c.comingSoon}</p>
                )}
              </article>
            ))}
            {products.length === 0 && (
              <p className="card">{c.noProducts}</p>
            )}
          </div>
        </section>

        <section id="how-it-works" className="landing-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">HOW IT WORKS</p>
              <h2>{c.howH2}</h2>
            </div>
            <p>{c.howLead}</p>
          </div>
          <ol className="steps">
            {c.steps.map(([title, text], i) => (
              <li key={title}>
                <span className="step-number">
                  0{i + 1} <span aria-hidden="true">{i === 2 ? "✧" : "↗"}</span>
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="payout-note">
            <span className="payout-symbol" aria-hidden="true">
              ¥
            </span>
            <div>
              <h3>{c.payoutH3}</h3>
              <p>{c.payoutBody}</p>
            </div>
          </div>
        </section>

        <section className="rules-section" id="rules">
          <div>
            <p className="eyebrow">PARTNER GUIDELINES</p>
            <h2>{c.rulesH2}</h2>
            <p>{c.rulesLead}</p>
          </div>
          <details>
            <summary>
              {c.rulesSummary}
              <span aria-hidden="true">＋</span>
            </summary>
            <ul>
              {c.rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="label">{c.rulesTiming}</p>
          </details>
        </section>

        <section id="signup" className="signup-section">
          <div className="signup-intro">
            <p className="eyebrow">LET’S CONNECT</p>
            <h2>
              {c.signupH2[0]}
              <br />
              {c.signupH2[1]}
            </h2>
            <p>
              {c.signupLead[0]}
              <br />
              {c.signupLead[1]}
              <br />
              {c.signupLead[2]}
            </p>
            <div className="signup-free">
              <span>{c.freeAmount}</span>
              <div>
                {c.freeUnit}
                <small>{c.freeLabel}</small>
              </div>
            </div>
            <p className="signup-login">
              {c.alreadyRegistered}{" "}
              <a href={login}>
                {c.login} <span aria-hidden="true">↗</span>
              </a>
            </p>
          </div>
          <div className="signup-form">
            <h3>{c.formH3}</h3>
            <p className="label">{c.formNote}</p>
            {error && (
              <p className="alert error" role="alert">
                {error}
              </p>
            )}
            <form action="/api/signup/" method="post" className="stack">
              <input type="hidden" name="locale" value={locale} />
              <div className="form-grid">
                <label>
                  {c.name} <span className="required">{c.required}</span>
                  <input
                    name="name"
                    required
                    autoComplete="name"
                    placeholder={c.namePlaceholder}
                  />
                </label>
                <label>
                  {c.company} <span className="optional">{c.optional}</span>
                  <input
                    name="company"
                    autoComplete="organization"
                    placeholder={c.companyPlaceholder}
                  />
                </label>
              </div>
              <label>
                {c.email} <span className="required">{c.required}</span>
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </label>
              <label>
                {c.phone} <span className="optional">{c.optional}</span>
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder={c.phonePlaceholder}
                />
              </label>
              <div className="form-checks">
                <label className="check">
                  <input type="checkbox" name="is_professional" />{" "}
                  {c.professional}
                </label>
                <label className="check">
                  <input type="checkbox" name="terms" required />{" "}
                  <span>
                    {c.termsBefore}
                    <a href="#rules">{c.termsLink}</a>
                    {c.termsAfter}{" "}
                    <span className="required">{c.required}</span>
                  </span>
                </label>
                <label className="check">
                  <input type="checkbox" name="marketing" defaultChecked />{" "}
                  {c.marketing}
                </label>
              </div>
              <button type="submit" className="action-primary">
                {c.submit} <span aria-hidden="true">↗</span>
              </button>
            </form>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <Link href={publicPath(locale, "/")} className="footer-brand">
          <Image
            src="/images/consilegy-logo.svg"
            alt="Consilegy"
            width={155}
            height={28}
            className="brand-logo"
          />
          <span>{c.footerTagline}</span>
        </Link>
        <p>© {new Date().getFullYear()} Consilegy</p>
        <a href="#rules">{c.footerRules}</a>
      </footer>
    </>
  );
}
