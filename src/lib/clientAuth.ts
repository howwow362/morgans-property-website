import crypto from "crypto";
import { cookies } from "next/headers";
import { ClientAccount, PublicClientAccount } from "@/lib/types";

export const CLIENT_SESSION_COOKIE = "mp_client_session";
const CLIENT_SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const SCRYPT_KEYLEN = 64;

export const PROGRESSION_STEP_NAMES = [
  "Instruction",
  "Viewings",
  "Offer Accepted",
  "Conveyancing",
  "Exchange",
  "Completion",
] as const;

export const DEFAULT_PROGRESSION_NOTES = [
  "Instructed · photos, floorplan & marketing being prepared",
  "Viewings being arranged and buyer feedback recorded",
  "Offer accepted · buyer checks & memorandum of sale",
  "Conveyancing in progress · searches and enquiries",
  "Exchange of contracts · completion date agreed",
  "Completion · key handover",
];

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (secret) return secret;
  // Fallback: derive from the admin password if no dedicated session secret is set.
  const pw = process.env.ADMIN_PASSWORD?.trim();
  return pw ? "mp-client-fallback:" + pw : null;
}

export function isClientAuthConfigured(): boolean {
  return Boolean(getSessionSecret());
}

export function normalizeEmail(email: unknown): string {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pin, salt, SCRYPT_KEYLEN);
  return "scrypt$" + salt.toString("hex") + "$" + hash.toString("hex");
}

export function verifyPin(pin: string, stored: string): boolean {
  try {
    const [scheme, saltHex, hashHex] = String(stored || "").split("$");
    if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
    const expected = Buffer.from(hashHex, "hex");
    const actual = crypto.scryptSync(pin, Buffer.from(saltHex, "hex"), expected.length);
    return expected.length > 0 && crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/** Constant-ish time dummy check so unknown emails take similar time to wrong PINs. */
const DUMMY_HASH = hashPin(crypto.randomBytes(12).toString("hex"));
export function dummyPinCheck(pin: string): void {
  verifyPin(pin, DUMMY_HASH);
}

function sign(payloadB64: string, secret: string): string {
  const key = crypto.createHash("sha256").update("client:" + secret, "utf8").digest();
  return crypto.createHmac("sha256", key).update(payloadB64).digest("base64url");
}

export function createClientSessionToken(clientId: string): string {
  const secret = getSessionSecret();
  if (!secret) throw new Error("Client session secret is not configured");
  const payloadB64 = Buffer.from(
    JSON.stringify({ typ: "client", clientId, exp: Date.now() + CLIENT_SESSION_TTL_MS }),
    "utf8"
  ).toString("base64url");
  return payloadB64 + "." + sign(payloadB64, secret);
}

export function verifyClientSessionToken(token: string | undefined): string | null {
  const secret = getSessionSecret();
  if (!secret || !token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [payloadB64, providedSig] = parts;
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(sign(payloadB64, secret), "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      typ?: string;
      clientId?: string;
      exp?: number;
    };
    if (parsed.typ !== "client" || typeof parsed.clientId !== "string") return null;
    if (typeof parsed.exp !== "number" || parsed.exp <= Date.now()) return null;
    return parsed.clientId;
  } catch {
    return null;
  }
}

export async function getAuthenticatedClientId(): Promise<string | null> {
  const cookieStore = await cookies();
  return verifyClientSessionToken(cookieStore.get(CLIENT_SESSION_COOKIE)?.value);
}

export function getClientCookieOptions(maxAgeSeconds = Math.floor(CLIENT_SESSION_TTL_MS / 1000)) {
  return {
    name: CLIENT_SESSION_COOKIE,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function stripPinHash(client: ClientAccount): PublicClientAccount {
  const { pinHash: _pinHash, ...rest } = client;
  void _pinHash;
  return rest;
}

export function newId(prefix: string): string {
  return prefix + "-" + Date.now().toString(36) + "-" + crypto.randomBytes(3).toString("hex");
}

function str(v: unknown, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function sanitizeViewings(input: unknown): ClientAccount["viewings"] | null {
  if (!Array.isArray(input)) return null;
  const allowed = ["Confirmed", "Completed", "Cancelled"];
  return input.slice(0, 200).map((raw) => {
    const v = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const status = allowed.includes(String(v.status)) ? (v.status as ClientAccount["viewings"][number]["status"]) : "Confirmed";
    return {
      id: str(v.id, 80) || newId("vw"),
      date: str(v.date, 120),
      viewer: str(v.viewer, 200),
      status,
      feedback: str(v.feedback, 2000),
    };
  });
}

export function sanitizeDocuments(input: unknown): ClientAccount["documents"] | null {
  if (!Array.isArray(input)) return null;
  return input.slice(0, 200).map((raw) => {
    const d = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const url = str(d.url, 1000);
    const safeUrl = /^(https?:\/\/|\/)/i.test(url) ? url : "";
    return {
      id: str(d.id, 80) || newId("doc"),
      name: str(d.name, 200),
      type: str(d.type, 120),
      updated: str(d.updated, 60),
      ...(safeUrl ? { url: safeUrl } : {}),
    };
  });
}

export function sanitizeNotes(input: unknown): string[] | null {
  if (!Array.isArray(input)) return null;
  const notes = DEFAULT_PROGRESSION_NOTES.slice();
  for (let i = 0; i < 6; i++) {
    if (typeof input[i] === "string") notes[i] = (input[i] as string).trim().slice(0, 300);
  }
  return notes;
}

export function clampStage(input: unknown, fallback = 1): number {
  const n = Number(input);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(6, Math.max(1, Math.round(n)));
}
