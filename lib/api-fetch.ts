"use server";

import { cookies, headers } from "next/headers";

const BASE = process.env.BACKEND_URL!;
const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "access_token";

async function buildHeaders(init?: HeadersInit) {
  const h = new Headers(init);
  const incommingHeaders = await headers();

  // Read cookie and forward it to the backend
  const jwt = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (jwt) {
    if (!h.has("cookie")) h.set("cookie", `${AUTH_COOKIE_NAME}=${jwt}`);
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
