import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: Request) {
  const cookieStore = cookies();
  const jwt = (await cookieStore).get("jwt")?.value;

  if (!jwt) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const backendUrl = new URL(`${process.env.BACKEND_URL}/api/users`);
    searchParams.forEach((value, key) => {
      backendUrl.searchParams.append(key, value);
    });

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
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const cookieStore = cookies();
  const jwt = (await cookieStore).get("jwt")?.value;

  if (!jwt) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const res = await fetch(`${process.env.BACKEND_URL}/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: `jwt=${jwt}` },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  const response = NextResponse.json(data, { status: res.status });

  return response;
}

export async function PUT(req: NextRequest) {
  const cookieStore = cookies();
  const jwt = (await cookieStore).get("jwt")?.value;

  if (!jwt) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { uuid, ...rest } = body;

  if (!uuid) {
    return NextResponse.json({ error: "UUID is required" }, { status: 400 });
  }

  const res = await fetch(`${process.env.BACKEND_URL}/api/users/${uuid}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Cookie: `jwt=${jwt}`,
    },
    body: JSON.stringify(rest),
  });

  const data = await res.json();

  return NextResponse.json(data, { status: res.status });
}
