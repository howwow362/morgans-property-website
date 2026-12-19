import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isDbConfigured, readState } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    const state = await readState();
    return NextResponse.json(
      { enquiries: state.enquiries },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.error("GET /api/admin/enquiries error:", err);
    return NextResponse.json({ error: "Failed to load enquiries" }, { status: 500 });
  }
}
