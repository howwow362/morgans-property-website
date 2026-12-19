import { NextResponse } from "next/server";
import { isDbConfigured, readState } from "@/lib/db";
import {
  createClientSessionToken,
  dummyPinCheck,
  getClientCookieOptions,
  isClientAuthConfigured,
  normalizeEmail,
  stripPinHash,
  verifyPin,
} from "@/lib/clientAuth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isDbConfigured() || !isClientAuthConfigured()) {
    return NextResponse.json({ error: "Client portal login is not available right now." }, { status: 503 });
  }
  let body: { email?: unknown; pin?: unknown };
  try {
    body = (await req.json()) as { email?: unknown; pin?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const email = normalizeEmail(body.email);
  const pin = typeof body.pin === "string" ? body.pin.trim() : typeof body.pin === "number" ? String(body.pin) : "";
  const invalid = () =>
    NextResponse.json(
      { error: "Incorrect email or access PIN. Please check your details or contact Morgan's Property." },
      { status: 401, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  if (!email || !pin) return invalid();

  try {
    const state = await readState();
    const client = state.clients.find((c) => normalizeEmail(c.email) === email);
    if (!client) {
      dummyPinCheck(pin);
      return invalid();
    }
    if (!verifyPin(pin, client.pinHash)) return invalid();

    const res = NextResponse.json(
      { authenticated: true, client: stripPinHash(client) },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
    res.cookies.set({ ...getClientCookieOptions(), value: createClientSessionToken(client.id) });
    return res;
  } catch (err) {
    console.error("POST /api/client/login error:", err);
    return NextResponse.json({ error: "Could not sign in right now. Please try again." }, { status: 500 });
  }
}
