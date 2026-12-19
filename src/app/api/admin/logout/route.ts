import { NextResponse } from "next/server";
import { getSessionCookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set({
    ...getSessionCookieOptions(0),
    value: "",
  });
  return res;
}
