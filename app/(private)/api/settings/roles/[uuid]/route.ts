import { NextRequest, NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-fetch";
import { ensureAuthOr401 } from "@/lib/ensure-auth";

type Ctx = { params: { uuid: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const unauthorized = await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const res = await apiFetch(`/api/roles/${params.uuid}`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch role" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const unauthorized = await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();

    const res = await apiFetch(`/api/roles/${params.uuid}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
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
