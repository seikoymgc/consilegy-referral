import { NextResponse } from "next/server";
import { LANG_COOKIE, SESSION_COOKIE, langCookieOptions, sessionCookieOptions, verifyLoginToken } from "@/lib/auth";
import { readBody } from "@/lib/http";
import { publicPath, toLocale } from "@/lib/i18n";

// ログインリンクの画面の「ログインする」ボタンから呼ぶ（メールの安全確認でトークンを使い切らないため）
export async function POST(req: Request) {
  const b = await readBody(req);
  const session = b.token ? await verifyLoginToken(b.token) : null;
  if (!session) {
    return NextResponse.redirect(new URL(publicPath(toLocale(b.locale), "/login/") + "?expired=1", req.url), 303);
  }
  const res = NextResponse.redirect(new URL("/my/", req.url), 303);
  res.cookies.set(SESSION_COOKIE, session, sessionCookieOptions());
  res.cookies.set(LANG_COOKIE, toLocale(b.locale), langCookieOptions);
  return res;
}
