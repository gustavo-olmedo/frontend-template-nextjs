import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const registerRes = await fetch(`${process.env.BACKEND_URL}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await registerRes.json();

  const response = NextResponse.json(data, { status: registerRes.status });

  return response;
}
