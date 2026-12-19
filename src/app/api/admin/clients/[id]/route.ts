import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isDbConfigured, readState, writeState } from "@/lib/db";
import { ClientAccount } from "@/lib/types";
import {
  clampStage,
  hashPin,
  isValidEmail,
  normalizeEmail,
  sanitizeDocuments,
  sanitizeNotes,
  sanitizeViewings,
  stripPinHash,
} from "@/lib/clientAuth";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    const { id } = await context.params;
    const body = (await req.json()) as Record<string, unknown>;
    const state = await readState();
    const idx = state.clients.findIndex((c) => c.id === id);
    if (idx === -1) return NextResponse.json({ error: "Client not found" }, { status: 404 });

    const current = state.clients[idx];
    const next: ClientAccount = { ...current };

    if (typeof body.name === "string") {
      if (!body.name.trim()) return NextResponse.json({ error: "Client name cannot be empty" }, { status: 400 });
      next.name = body.name.trim();
    }
    if (typeof body.email === "string") {
      const email = normalizeEmail(body.email);
      if (!isValidEmail(email)) return NextResponse.json({ error: "A valid client email is required" }, { status: 400 });
      if (state.clients.some((c) => c.id !== id && normalizeEmail(c.email) === email)) {
        return NextResponse.json({ error: "A client with this email already exists" }, { status: 409 });
      }
      next.email = email;
    }
    if (typeof body.propertySlug === "string") {
      if (body.propertySlug.trim()) next.propertySlug = body.propertySlug.trim();
      else delete next.propertySlug;
    }
    if (typeof body.propertyTitle === "string") next.propertyTitle = body.propertyTitle.trim() || "Your property";
    if (typeof body.propertyPrice === "string") next.propertyPrice = body.propertyPrice.trim();
    if (body.onlineViews !== undefined) {
      const n = Number(body.onlineViews);
      if (Number.isFinite(n)) next.onlineViews = Math.max(0, Math.round(n));
    }
    if (typeof body.viewsTrend === "string") {
      if (body.viewsTrend.trim()) next.viewsTrend = body.viewsTrend.trim();
      else delete next.viewsTrend;
    }
    if (body.progressionStage !== undefined) {
      next.progressionStage = clampStage(body.progressionStage, current.progressionStage);
    }
    if (body.progressionNotes !== undefined) {
      const notes = sanitizeNotes(body.progressionNotes);
      if (notes) next.progressionNotes = notes;
    }
    if (body.viewings !== undefined) {
      const v = sanitizeViewings(body.viewings);
      if (v) next.viewings = v;
    }
    if (body.documents !== undefined) {
      const d = sanitizeDocuments(body.documents);
      if (d) next.documents = d;
    }
    const newPin =
      typeof body.pin === "string" ? body.pin.trim() : typeof body.pin === "number" ? String(body.pin) : "";
    if (newPin) {
      if (newPin.length < 4) return NextResponse.json({ error: "Access PIN must be at least 4 characters" }, { status: 400 });
      next.pinHash = hashPin(newPin);
    }

    next.updatedAt = new Date().toISOString();
    state.clients = state.clients.map((c, i) => (i === idx ? next : c));
    await writeState(state);
    return NextResponse.json({ client: stripPinHash(next), clients: state.clients.map(stripPinHash) });
  } catch (err) {
    console.error("PATCH /api/admin/clients/[id] error:", err);
    return NextResponse.json({ error: "Failed to update client" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    const { id } = await context.params;
    const state = await readState();
    if (!state.clients.some((c) => c.id === id)) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }
    state.clients = state.clients.filter((c) => c.id !== id);
    await writeState(state);
    return NextResponse.json({ ok: true, clients: state.clients.map(stripPinHash) });
  } catch (err) {
    console.error("DELETE /api/admin/clients/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete client" }, { status: 500 });
  }
}
