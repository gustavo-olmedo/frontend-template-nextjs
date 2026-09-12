import "server-only";

import { cookies, headers } from "next/headers";
import { backendFetch } from "@/lib/backend-fetch";
import {
  AUTH_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  clearAuthCookies,
  getAuthTokens,
  setAuthCookies,
} from "@/lib/auth-cookies";

const BASE = process.env.BACKEND_URL!;

async function buildHeaders(init?: HeadersInit) {
  const h = new Headers(init);
  const incoming = await headers();
  const c = await cookies();

  const access = c.get(AUTH_COOKIE_NAME)?.value;
  if (access && !h.has("cookie"))
    h.set("cookie", `${AUTH_COOKIE_NAME}=${access}`);

  for (const key of ["x-request-id", "accept-language", "user-agent"]) {
    const v = incoming.get(key);
    if (v && !h.has(key)) h.set(key, v);
  }
  return h;
}

export async function refreshTokensOnce(): Promise<boolean> {
  const c = await cookies();
  const refresh = c.get(REFRESH_COOKIE_NAME)?.value;
  if (!refresh) return false;

  const incoming = await headers();
  const res = await backendFetch(new URL("/api/token/refresh", BASE), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: `${REFRESH_COOKIE_NAME}=${refresh}`, // attach ONLY here
      "accept-language": incoming.get("accept-language") ?? "",
      "user-agent": incoming.get("user-agent") ?? "",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    clearAuthCookies(c);
    return false;
  }

  const { accessToken, refreshToken } = getAuthTokens(res.headers);
  if (!accessToken || !refreshToken) {
    clearAuthCookies(c);
    return false;
  }

  setAuthCookies(c, { accessToken, refreshToken });
  return true;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const url = new URL(path, BASE);
  const h = await buildHeaders(init.headers);
  return backendFetch(url, { ...init, headers: h, cache: "no-store" });
}
