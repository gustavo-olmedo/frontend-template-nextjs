import { headers } from "next/headers";

const BASE = process.env.BACKEND_URL!;

export async function apiFetch(path: string, init: RequestInit = {}) {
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
