import { NextRequest, NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-fetch";
import { ensureAuthOr401 } from "@/lib/ensure-auth";

export async function GET() {
  const unauthorized = await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const res = await apiFetch(`/api/roles`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch roles" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const unauthorized = await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const res = await apiFetch(`/api/roles`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Failed to create role" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const unauthorized = await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const { uuid, ...rest } = body ?? {};
    if (!uuid) {
      return NextResponse.json({ error: "UUID is required" }, { status: 400 });
    }

    const res = await apiFetch(`/api/roles/${uuid}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rest),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Failed to update role" },
      { status: 500 }
    );
  }
}
