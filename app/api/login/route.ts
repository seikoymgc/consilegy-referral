import { db, operatorId } from "@/lib/db";
import { LANG_COOKIE, clientIp, langCookieOptions, sendLoginLink } from "@/lib/auth";
import { publicPath, toLocale } from "@/lib/i18n";
import { readBody, respond, withParam } from "@/lib/http";

export async function POST(req: Request) {
  const b = await readBody(req);
  const email = (b.email ?? "").toLowerCase();
  const locale = toLocale(b.locale); // ログイン画面の言語

  if (email) {
    const op = await operatorId();
    const { data: p } = await db().from("partners")
      .select("id, status").eq("operator_id", op).eq("email", email).maybeSingle();
    if (p && p.status === "active") await sendLoginLink(p.id, email, await clientIp(), locale);
  }
  // 応答は登録の有無にかかわらず同じ
  const res = respond(req, withParam(publicPath(locale, "/login/"), "sent", "1"), { ok: true });
  res.cookies.set(LANG_COOKIE, locale, langCookieOptions);
  return res;
}
