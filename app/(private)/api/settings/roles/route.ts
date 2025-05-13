import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const cookieStore = cookies();
  const jwt = (await cookieStore).get("jwt")?.value;

  if (!jwt) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const backendUrl = new URL(`${process.env.BACKEND_URL}/api/roles`);
    const res = await fetch(backendUrl, {
      headers: {
        Cookie: `jwt=${jwt}`,
      },
    });

    const result = await res.json();

    if (!result.ok) {
      return NextResponse.json(result, { status: res.status });
    }

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch roles" },
      { status: 500 }
    );
  }
}
