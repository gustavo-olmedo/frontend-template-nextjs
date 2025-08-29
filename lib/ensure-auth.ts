import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function ensureAuthOr401() {
  const c = await cookies();
  const jwt = c.get("jwt")?.value;
  if (!jwt) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // undefined = ok
}
