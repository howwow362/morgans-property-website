import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isDbConfigured, readState, writeState } from "@/lib/db";
import { ClientAccount } from "@/lib/types";
import {
  DEFAULT_PROGRESSION_NOTES,
  clampStage,
  hashPin,
  isValidEmail,
  newId,
  normalizeEmail,
  sanitizeDocuments,
  sanitizeNotes,
  sanitizeViewings,
  stripPinHash,
} from "@/lib/clientAuth";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store, max-age=0" };

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    const state = await readState();
    return NextResponse.json({ clients: state.clients.map(stripPinHash) }, { headers: noStore });
  } catch (err) {
    console.error("GET /api/admin/clients error:", err);
    return NextResponse.json({ error: "Failed to load clients" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = normalizeEmail(body.email);
    const pin =
      typeof body.pin === "string" ? body.pin.trim() : typeof body.pin === "number" ? String(body.pin) : "";
    if (!name) return NextResponse.json({ error: "Client name is required" }, { status: 400 });
    if (!isValidEmail(email)) return NextResponse.json({ error: "A valid client email is required" }, { status: 400 });
    if (pin.length < 4) return NextResponse.json({ error: "Access PIN must be at least 4 characters" }, { status: 400 });

    const state = await readState();
    if (state.clients.some((c) => normalizeEmail(c.email) === email)) {
      return NextResponse.json({ error: "A client with this email already exists" }, { status: 409 });
    }

    const propertySlug =
      typeof body.propertySlug === "string" && body.propertySlug.trim() ? body.propertySlug.trim() : undefined;
    const linked = propertySlug ? state.properties.find((p) => p.slug === propertySlug) : undefined;
    const propertyTitle =
      (typeof body.propertyTitle === "string" && body.propertyTitle.trim()) ||
      (linked ? [linked.address, linked.postcode].filter(Boolean).join(", ") : "");
    const propertyPrice =
      (typeof body.propertyPrice === "string" && body.propertyPrice.trim()) ||
      (linked
        ? linked.priceQualifier + " £" + linked.price.toLocaleString("en-GB") + (linked.category === "rent" ? " pcm" : "")
        : "");

    const now = new Date().toISOString();
    const client: ClientAccount = {
      id: newId("cli"),
      name,
      email,
      pinHash: hashPin(pin),
      ...(propertySlug ? { propertySlug } : {}),
      propertyTitle: propertyTitle || "Your property",
      propertyPrice,
      onlineViews: Number.isFinite(Number(body.onlineViews)) ? Math.max(0, Math.round(Number(body.onlineViews))) : 0,
      ...(typeof body.viewsTrend === "string" && body.viewsTrend.trim() ? { viewsTrend: body.viewsTrend.trim() } : {}),
      progressionStage: clampStage(body.progressionStage, 1),
      progressionNotes: sanitizeNotes(body.progressionNotes) ?? DEFAULT_PROGRESSION_NOTES.slice(),
      viewings: sanitizeViewings(body.viewings) ?? [],
      documents: sanitizeDocuments(body.documents) ?? [],
      createdAt: now,
      updatedAt: now,
    };
    state.clients = [client, ...state.clients];
    await writeState(state);
    return NextResponse.json(
      { client: stripPinHash(client), clients: state.clients.map(stripPinHash) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/clients error:", err);
    return NextResponse.json({ error: "Failed to create client" }, { status: 500 });
  }
}
