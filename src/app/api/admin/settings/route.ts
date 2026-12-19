import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isDbConfigured, readState, writeState } from "@/lib/db";
import { AgencySettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const patch = (await req.json()) as Partial<AgencySettings>;
    const state = await readState();
    state.settings = {
      ...state.settings,
      ...patch,
    };
    await writeState(state);
    return NextResponse.json({ settings: state.settings });
  } catch (err) {
    console.error("PATCH /api/admin/settings error:", err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
