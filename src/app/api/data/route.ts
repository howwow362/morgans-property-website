import { NextResponse } from "next/server";
import { readPublicData } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await readPublicData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err) {
    console.error("GET /api/data error:", err);
    return NextResponse.json(
      { error: "Failed to load property data" },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
