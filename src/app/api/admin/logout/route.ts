import { NextResponse } from "next/server";
import { getClearSessionCookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Accepts POST with an empty body so navigator.sendBeacon("/api/admin/logout") works.
export async function POST() {
  const res = NextResponse.json(
    { authenticated: false },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
  res.cookies.set({
    ...getClearSessionCookieOptions(),
    value: "",
  });
  return res;
}
