import { NextRequest, NextResponse } from "next/server";
import { refreshTokensOnce } from "@/lib/api-fetch";

export async function GET(req: NextRequest) {
  const ok = await refreshTokensOnce();
  const requestedPath = req.nextUrl.searchParams.get("returnTo");
  const returnTo =
    requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
      ? requestedPath
      : "/home";
  const dest = new URL(returnTo, req.url);
  if (!ok) {
    dest.pathname = "/login";
    dest.search = "";
  }

  return NextResponse.redirect(dest);
}
