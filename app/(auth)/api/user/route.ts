import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-fetch";

export async function GET() {
  try {
    const res = await apiFetch("/api/user");
    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch current logged in user" },
      { status: 500 }
    );
  }
}
