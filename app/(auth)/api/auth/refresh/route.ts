import { NextRequest, NextResponse } from "next/server";
import { refreshTokensOnce } from "@/lib/api-fetch";

export async function GET(req: NextRequest) {
  const ok = await refreshTokensOnce();
  const returnTo = req.nextUrl.searchParams.get("returnTo") || "/home";
  const dest = new URL(returnTo, req.url);
  if (!ok) dest.pathname = "/login";

  return NextResponse.redirect(dest);
}
