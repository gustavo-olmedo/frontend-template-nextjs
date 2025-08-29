import { NextRequest, NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-fetch";
import { ensureAuthOr401 } from "@/lib/ensure-auth";

type Ctx = { params: { uuid: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const unauthorized = await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const res = await apiFetch(`/api/users/${params.uuid}`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch user" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const unauthorized = await ensureAuthOr401();
  if (unauthorized) return unauthorized;

  try {
    const res = await apiFetch(`/api/users/${params.uuid}`, {
      method: "DELETE",
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { message: "Failed to delete user" },
      { status: 500 }
    );
  }
}
