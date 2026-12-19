import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isDbConfigured, readState, slugifyTitle, writeState } from "@/lib/db";
import { Property } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const body = (await req.json()) as Omit<Property, "id" | "slug" | "createdAt">;
    if (!body.title || !body.town || !body.postcode) {
      return NextResponse.json(
        { error: "Title, town, and postcode are required" },
        { status: 400 }
      );
    }

    const newProp: Property = {
      ...body,
      id: "prop-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 5),
      slug: slugifyTitle(`${body.title}-${body.postcode}`),
      createdAt: new Date().toISOString(),
    };

    const state = await readState();
    state.properties = [newProp, ...state.properties];
    await writeState(state);

    return NextResponse.json(
      { property: newProp, properties: state.properties },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/properties error:", err);
    return NextResponse.json({ error: "Failed to create property" }, { status: 500 });
  }
}
