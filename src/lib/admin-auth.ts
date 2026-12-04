import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "mbm_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

interface AuthConfigResult {
  configured: boolean;
  password: string;
  secret: string;
  isDevFallback: boolean;
}

export function getAdminAuthConfig(): AuthConfigResult {
  const envPassword = process.env.ADMIN_PASSWORD?.trim() ?? "";
  const isProd = process.env.NODE_ENV === "production";

  if (!envPassword) {
    if (isProd) {
      return {
        configured: false,
        password: "",
        secret: "",
        isDevFallback: false,
      };
    }

    const devPassword = "mbm-dev-admin";
    return {
      configured: true,
      password: devPassword,
      secret:
        process.env.ADMIN_SECRET?.trim() ||
        createHash("sha256").update(`${devPassword}:mbm-local-secret`).digest("hex"),
      isDevFallback: true,
    };
  }

  return {
    configured: true,
    password: envPassword,
    secret:
      process.env.ADMIN_SECRET?.trim() ||
      createHash("sha256").update(`${envPassword}:mbm-session-v1`).digest("hex"),
    isDevFallback: false,
  };
}

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyPassword(candidate: string): { valid: boolean; configured: boolean } {
  const config = getAdminAuthConfig();
  if (!config.configured) {
    return { valid: false, configured: false };
  }
  const a = sha256Buffer(candidate);
  const b = sha256Buffer(config.password);
  return { valid: timingSafeEqual(a, b), configured: true };
}

export function signAdminSessionToken(): string {
  const config = getAdminAuthConfig();
  if (!config.configured) {
    throw new Error("Admin authentication is not configured.");
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `admin.${exp}`;
  const sig = createHmac("sha256", config.secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const config = getAdminAuthConfig();
  if (!config.configured) return false;

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "admin") return false;

  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const payload = `${parts[0]}.${parts[1]}`;
  const expectedSig = createHmac("sha256", config.secret).update(payload).digest("hex");
  return timingSafeEqual(sha256Buffer(parts[2]), sha256Buffer(expectedSig));
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function isRequestHttps(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function getSessionCookieOptions(secure = false) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure,
    maxAge: SESSION_TTL_SECONDS,
  };
}
