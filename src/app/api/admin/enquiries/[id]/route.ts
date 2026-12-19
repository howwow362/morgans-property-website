import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isDbConfigured, readState, writeState } from "@/lib/db";
import { Enquiry } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: Enquiry["status"][] = ["New", "Contacted", "Booked", "Archived"];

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
    const body = (await req.json()) as { status?: Enquiry["status"] };
    if (!body.status || !ALLOWED_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Invalid enquiry status" }, { status: 400 });
    }

    const state = await readState();
    let updated: Enquiry | null = null;
    state.enquiries = state.enquiries.map((e) => {
      if (e.id === id) {
        updated = { ...e, status: body.status! };
        return updated;
      }
      return e;
    });

    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    await writeState(state);
    return NextResponse.json({ enquiry: updated, enquiries: state.enquiries });
  } catch (err) {
    console.error("PATCH /api/admin/enquiries/[id] error:", err);
    return NextResponse.json({ error: "Failed to update enquiry" }, { status: 500 });
  }
}
