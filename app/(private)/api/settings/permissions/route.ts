import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-fetch";
import { ensureAuthOr401 } from "@/lib/ensure-auth";

export async function GET() {
  const unauthorized = await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const res = await apiFetch(`/api/permissions`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch permissions" },
      { status: 500 }
    );
  }
}
