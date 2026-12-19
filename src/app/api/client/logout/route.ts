import { NextResponse } from "next/server";
import { getClientCookieOptions } from "@/lib/clientAuth";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set({ ...getClientCookieOptions(0), value: "" });
  return res;
}
