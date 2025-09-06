import { cookies, headers } from "next/headers";

const BASE = process.env.BACKEND_URL!;

export async function apiFetchOld(path: string, init: RequestInit = {}) {
  const incoming = await headers();
  const h = new Headers(init.headers);

  const cookie = incoming.get("cookie");
  if (cookie && !h.has("cookie")) h.set("cookie", cookie);

  const reqId = incoming.get("x-request-id");
  if (reqId && !h.has("x-request-id")) h.set("x-request-id", reqId);

  return fetch(`${BASE}${path}`, {
    ...init,
    headers: h,
    cache: "no-store",
  });
}

async function buildHeaders(init?: HeadersInit) {
  const h = new Headers(init);
  const incommingHeaders = await headers();

  // Read cookie and forward it to the backend
  const jwt = (await cookies()).get("jwt")?.value;
  if (jwt) {
    if (!h.has("cookie")) h.set("cookie", `jwt=${jwt}`);
    if (!h.has("authorization")) h.set("authorization", `Bearer ${jwt}`);
  }

  // Forward a few useful headers
  for (const key of ["x-request-id", "accept-language", "user-agent"]) {
    const value = incommingHeaders.get(key);
    if (value && !h.has(key)) h.set(key, value);
  }

  return h;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const url = new URL(path, BASE);
  const headers = await buildHeaders(init.headers);
  return fetch(url, { ...init, headers, cache: "no-store" });
}
