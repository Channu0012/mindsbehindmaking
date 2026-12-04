import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getSessionCookieOptions,
  isRequestHttps,
  signAdminSessionToken,
  verifyPassword,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { password?: unknown };
    const password = typeof body.password === "string" ? body.password : "";

    if (!password) {
      return NextResponse.json({ error: "Passcode is required." }, { status: 400 });
    }

    const result = verifyPassword(password);
    if (!result.configured) {
      return NextResponse.json(
        { error: "Server ADMIN_PASSWORD environment variable is not configured." },
        { status: 500 },
      );
    }

    if (!result.valid) {
      return NextResponse.json({ error: "Invalid studio passcode." }, { status: 401 });
    }

    const token = signAdminSessionToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      ADMIN_COOKIE_NAME,
      token,
      getSessionCookieOptions(isRequestHttps(request)),
    );
    return response;
  } catch (error) {
    console.error("[api/admin/login] Error:", error);
    return NextResponse.json({ error: "Unable to process sign-in." }, { status: 500 });
  }
}
