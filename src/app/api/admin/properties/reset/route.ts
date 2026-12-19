import { NextResponse } from "next/server";
import { SEED_PROPERTIES } from "@/data/seed";
import { isAdminAuthenticated } from "@/lib/auth";
import { isDbConfigured, readState, writeState } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const state = await readState();
    state.properties = SEED_PROPERTIES;
    await writeState(state);
    return NextResponse.json({ properties: state.properties });
  } catch (err) {
    console.error("POST /api/admin/properties/reset error:", err);
    return NextResponse.json({ error: "Failed to reset properties" }, { status: 500 });
  }
}
