import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const loginRes = await fetch(`${process.env.BACKEND_URL}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await loginRes.json();

  const response = NextResponse.json(data, { status: loginRes.status });

  const cookie = loginRes.headers.get("set-cookie");
  if (cookie) {
    response.headers.set("set-cookie", cookie);
  }

  return response;
}
