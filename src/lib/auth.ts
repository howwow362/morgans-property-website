import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "morgans_admin_session";
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours max server-side

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  // Accept any non-empty secret; it is stretched to a 32-byte HMAC key below.
  return secret && secret.length > 0 ? secret : null;
}

function getAdminPassword(): string | null {
  const pw = process.env.ADMIN_PASSWORD?.trim();
  return pw && pw.length > 0 ? pw : null;
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(getSessionSecret() && getAdminPassword());
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  if (!expected || typeof candidate !== "string") return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

function signPayload(payloadB64: string, secret: string): string {
  const key = crypto.createHash("sha256").update(secret, "utf8").digest();
  return crypto.createHmac("sha256", key).update(payloadB64).digest("base64url");
}

export function createSessionToken(): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET is not configured");
  }
  const payload = JSON.stringify({
    sub: "morgans-admin",
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  const secret = getSessionSecret();
  if (!secret || !token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = signPayload(payloadB64, secret);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      sub?: string;
      exp?: number;
    };
    return parsed.sub === "morgans-admin" && typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

/**
 * Session-only cookie: no maxAge / expires, so closing the browser always clears it.
 * The signed token itself also expires server-side after SESSION_TTL_MS (2 hours).
 */
export function getSessionCookieOptions() {
  return {
    name: ADMIN_SESSION_COOKIE,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
}

/** Options used to delete the admin cookie on logout. */
export function getClearSessionCookieOptions() {
  return { ...getSessionCookieOptions(), maxAge: 0 };
}
