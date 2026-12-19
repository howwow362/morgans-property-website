import { NextResponse } from "next/server";
import { isDbConfigured, readState, writeState } from "@/lib/db";
import { Enquiry } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { error: "Database not configured yet" },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as Partial<Enquiry>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const type =
      body.type === "viewing" || body.type === "valuation" || body.type === "contact"
        ? body.type
        : "contact";

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required" },
        { status: 400 }
      );
    }

    const enquiry: Enquiry = {
      id: "enq-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      type,
      name,
      email,
      phone,
      propertyId: typeof body.propertyId === "string" ? body.propertyId : undefined,
      propertyTitle: typeof body.propertyTitle === "string" ? body.propertyTitle : undefined,
      postcode: typeof body.postcode === "string" ? body.postcode : undefined,
      address: typeof body.address === "string" ? body.address : undefined,
      propertyType: typeof body.propertyType === "string" ? body.propertyType : undefined,
      bedrooms: typeof body.bedrooms === "number" ? body.bedrooms : undefined,
      bathrooms: typeof body.bathrooms === "number" ? body.bathrooms : undefined,
      condition: typeof body.condition === "string" ? body.condition : undefined,
      preferredDate: typeof body.preferredDate === "string" ? body.preferredDate : undefined,
      message: typeof body.message === "string" ? body.message : undefined,
      estimatedRange: typeof body.estimatedRange === "string" ? body.estimatedRange : undefined,
      createdAt: new Date().toISOString(),
      status: "New",
    };

    const state = await readState();
    state.enquiries = [enquiry, ...state.enquiries];
    await writeState(state);

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/enquiries error:", err);
    return NextResponse.json({ error: "Failed to save enquiry" }, { status: 500 });
  }
}
