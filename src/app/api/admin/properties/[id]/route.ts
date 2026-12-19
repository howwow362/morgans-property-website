import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isDbConfigured, readState, writeState } from "@/lib/db";
import { Property } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    const patch = (await req.json()) as Partial<Property>;
    const state = await readState();
    let updated: Property | null = null;

    state.properties = state.properties.map((p) => {
      if (p.id === id) {
        updated = { ...p, ...patch, id: p.id };
        return updated;
      }
      return p;
    });

    if (!updated) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    await writeState(state);
    return NextResponse.json({ property: updated, properties: state.properties });
  } catch (err) {
    console.error("PATCH /api/admin/properties/[id] error:", err);
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    const state = await readState();
    const before = state.properties.length;
    state.properties = state.properties.filter((p) => p.id !== id);

    if (state.properties.length === before) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    await writeState(state);
    return NextResponse.json({ properties: state.properties });
  } catch (err) {
    console.error("DELETE /api/admin/properties/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete property" }, { status: 500 });
  }
}
