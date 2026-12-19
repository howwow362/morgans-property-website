import { NextResponse } from "next/server";
import { isDbConfigured, readState } from "@/lib/db";
import { getAuthenticatedClientId, stripPinHash } from "@/lib/clientAuth";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store, max-age=0" };

export async function GET() {
  const clientId = await getAuthenticatedClientId();
  if (!clientId) {
    return NextResponse.json({ authenticated: false }, { status: 401, headers: noStore });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ authenticated: false }, { status: 401, headers: noStore });
  }
  try {
    const state = await readState();
    const client = state.clients.find((c) => c.id === clientId);
    if (!client) {
      return NextResponse.json({ authenticated: false }, { status: 401, headers: noStore });
    }
    return NextResponse.json({ authenticated: true, client: stripPinHash(client) }, { headers: noStore });
  } catch (err) {
    console.error("GET /api/client/me error:", err);
    return NextResponse.json({ error: "Failed to load client portal" }, { status: 500, headers: noStore });
  }
}
