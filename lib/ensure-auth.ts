import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function ensureAuthOr401() {
  const c = await cookies();
  const cookieName = process.env.AUTH_COOKIE_NAME ?? "access_token";
  const jwt = c.get(cookieName)?.value;
  if (!jwt) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // undefined = ok
}
