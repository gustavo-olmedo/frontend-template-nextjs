import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = cookies();
  const jwt = (await cookieStore).get("jwt")?.value;

  if (!jwt) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const res = await fetch(`${process.env.BACKEND_URL}/api/user`, {
      headers: {
        Cookie: `jwt=${jwt}`,
      },
    });

    const user = await res.json();

    if (!res.ok) {
      return NextResponse.json(user, { status: res.status });
    }

    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch current logged in user" },
      { status: 500 }
    );
  }
}
