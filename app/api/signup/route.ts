import { db, operatorId } from "@/lib/db";
import { referralCode } from "@/lib/crypto";
import { LANG_COOKIE, clientIp, langCookieOptions, sendLoginLink } from "@/lib/auth";
import { messages, publicPath, toLocale } from "@/lib/i18n";
import { readBody, respond, withParam } from "@/lib/http";

const TERMS_VERSION = "2026-10"; // 紹介の決まりの版

export async function POST(req: Request) {
  const b = await readBody(req);
  const locale = toLocale(b.locale);
  const t = messages(locale).errors;
  const home = publicPath(locale, "/");
  const email = (b.email ?? "").toLowerCase();
  if (!email || !b.name) {
    return respond(req, withParam(home, "error", t.nameEmail) + "#signup",
      { error: "name_and_email_required" }, 400);
  }
  if (b.terms !== "on" && b.terms !== "true") {
    return respond(req, withParam(home, "error", t.terms) + "#signup",
      { error: "terms_required" }, 400);
  }

  const op = await operatorId();
  const { data: existing } = await db().from("partners")
    .select("id, status").eq("operator_id", op).eq("email", email).maybeSingle();

  let partnerId = existing?.id as string | undefined;
  if (!partnerId) {
    // 紹介コードは1人1つ（重複したら作り直す）
    for (let i = 0; i < 5 && !partnerId; i++) {
      const { data, error } = await db().from("partners").insert({
        operator_id: op,
        email,
        name: b.name,
        company: b.company || null,
        phone: b.phone || null,
        referral_code: referralCode(),
        is_professional: b.is_professional === "on",
        terms_version: TERMS_VERSION,
        terms_agreed_at: new Date().toISOString(),
        marketing_opt_in: b.marketing === "on",
        locale,
      }).select("id").single();
      if (!error) partnerId = data.id;
      else if (!error.message.includes("referral_code")) break;
    }
  }

  if (partnerId && (existing?.status ?? "active") === "active") {
    await sendLoginLink(partnerId, email, await clientIp(), locale);
  }
  // 登録済みかどうかに関わらず同じ応答
  // メールは今見ている画面の言語で送る（登録済みの人でも同じ）
  const res = respond(req, withParam(publicPath(locale, "/login/"), "sent", "1"), { ok: true });
  res.cookies.set(LANG_COOKIE, locale, langCookieOptions);
  return res;
}
