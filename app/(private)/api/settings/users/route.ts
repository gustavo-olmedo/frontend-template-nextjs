import { NextRequest, NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-fetch";
import { ensureAuthOr401 } from "@/lib/ensure-auth";

export async function GET(req: NextRequest) {
  const unauthorized = await await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const params = Object.fromEntries(req.nextUrl.searchParams.entries());
    const qs = new URLSearchParams(params).toString();
    const url = `/api/users${qs ? `?${qs}` : ""}`;

    const res = await apiFetch(url);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    console.log("error", err);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const unauthorized = await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const res = await apiFetch(`/api/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Failed to create user" },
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

    const res = await apiFetch(`/api/users/${uuid}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rest),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}
