import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, getSessionCookieOptions, isRequestHttps } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    ...getSessionCookieOptions(isRequestHttps(request)),
    maxAge: 0,
  });
  return response;
}
