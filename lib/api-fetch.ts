"use server";

import { cookies, headers } from "next/headers";
import { decodeJwt } from "jose";

const BASE = process.env.BACKEND_URL!;
const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "jwt";
const REFRESH_COOKIE_NAME = process.env.REFRESH_COOKIE_NAME ?? "rt";

function getCookieValueFromSetCookieHeader(
  headerValue: string | null | undefined,
  cookieName: string
): string | undefined {
  if (!headerValue) return;
  const parts = headerValue.split(/,(?=[^;=]+=[^;]+)/g);
  const re = new RegExp(`(?:^|\\s)${cookieName}=([^;]+)`, "i");
  for (const p of parts) {
    const m = p.match(re);
    if (m?.[1]) return m[1];
  }
}

function getJwtMaxAgeSeconds(token: string, skewSeconds = 30) {
  try {
    const { exp } = decodeJwt(token) as { exp?: number };
    if (typeof exp !== "number") return;
    const now = Math.floor(Date.now() / 1000);
    return Math.max(0, exp - now - skewSeconds);
  } catch {
    return;
  }
}

async function buildHeaders(init?: HeadersInit) {
  const h = new Headers(init);
  const incoming = await headers();
  const c = await cookies();

  // Forward cookies (access + refresh) so the backend can use them when needed
  const access = c.get(AUTH_COOKIE_NAME)?.value;
  const refresh = c.get(REFRESH_COOKIE_NAME)?.value;
  if (access || refresh) {
    const forwarded = [
      access && `${AUTH_COOKIE_NAME}=${access}`,
      refresh && `${REFRESH_COOKIE_NAME}=${refresh}`,
    ]
      .filter(Boolean)
      .join("; ");
    if (!h.has("cookie")) h.set("cookie", forwarded);
  }

  // Also send Authorization with the access token for convenience
  if (access && !h.has("authorization"))
    h.set("authorization", `Bearer ${access}`);

  for (const key of ["x-request-id", "accept-language", "user-agent"]) {
    const value = incoming.get(key);
    if (value && !h.has(key)) h.set(key, value);
  }

  return h;
}

async function tryRefresh(): Promise<boolean> {
  const c = await cookies();
  const refresh = c.get(REFRESH_COOKIE_NAME)?.value;
  if (!refresh) return false;

  const incoming = await headers();

  const res = await fetch(new URL("/api/token/refresh", BASE), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // forward cookies (both access & refresh) so backend can read refresh cookie
      cookie: [
        c.get(AUTH_COOKIE_NAME)?.value &&
          `${AUTH_COOKIE_NAME}=${c.get(AUTH_COOKIE_NAME)!.value}`,
        `${REFRESH_COOKIE_NAME}=${refresh}`,
      ]
        .filter(Boolean)
        .join("; "),
      "accept-language": incoming.get("accept-language") ?? "",
      "user-agent": incoming.get("user-agent") ?? "",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    // Refresh failed — clear cookies so the app will redirect to login on next guard
    c.delete(AUTH_COOKIE_NAME);
    c.delete(REFRESH_COOKIE_NAME);
    return false;
  }

  const setCookie = res.headers.get("set-cookie");
  // Access token may come via Set-Cookie or JSON
  const newAccess =
    getCookieValueFromSetCookieHeader(setCookie, AUTH_COOKIE_NAME) ||
    (await res
      .clone()
      .json()
      .then((j) => j?.accessToken)
      .catch(() => undefined));

  if (!newAccess) return false;

  const accessMaxAge = getJwtMaxAgeSeconds(newAccess);
  c.set(AUTH_COOKIE_NAME, newAccess, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(typeof accessMaxAge === "number" ? { maxAge: accessMaxAge } : {}),
  });

  // If your backend rotates refresh tokens, capture the new one too:
  const newRefresh = getCookieValueFromSetCookieHeader(
    setCookie,
    REFRESH_COOKIE_NAME
  );
  if (newRefresh) {
    const refreshMaxAge = getJwtMaxAgeSeconds(newRefresh) ?? 60 * 60 * 24 * 90;
    c.set(REFRESH_COOKIE_NAME, newRefresh, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: refreshMaxAge,
    });
  }

  return true;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const url = new URL(path, BASE);
  const h = await buildHeaders(init.headers);

  // 1st attempt
  let res = await fetch(url, { ...init, headers: h, cache: "no-store" });

  // On 401/403, try refresh once, then retry the original request
  if (res.status === 401 || res.status === 403) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      const h2 = await buildHeaders(init.headers);
      res = await fetch(url, { ...init, headers: h2, cache: "no-store" });
    }
  }

  return res;
}
