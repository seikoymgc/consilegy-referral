import { NextResponse } from "next/server";
import { SESSION_COOKIE, requestLocale, revokeCurrentSession } from "@/lib/auth";
import { publicPath } from "@/lib/i18n";

export async function POST(req: Request) {
  await revokeCurrentSession();
  const res = NextResponse.redirect(new URL(publicPath(await requestLocale(), "/login/"), req.url), 303);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
