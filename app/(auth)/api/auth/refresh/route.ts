import { NextRequest, NextResponse } from "next/server";
import { refreshTokensOnce } from "@/lib/api-fetch";
import { safeInternalPath } from "@/lib/safe-redirect";

export async function GET(req: NextRequest) {
  const ok = await refreshTokensOnce();
  const returnTo = safeInternalPath(
    req.nextUrl.searchParams.get("returnTo")
  );
  const dest = new URL(returnTo, req.url);
  if (!ok) {
    dest.pathname = "/login";
    dest.search = "";
  }

  return NextResponse.redirect(dest);
}
