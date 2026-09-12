"use server";

import { cookies, headers } from "next/headers";
import { decodeJwt } from "jose";

const BASE = process.env.BACKEND_URL!;
const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "access_token";
const REFRESH_COOKIE_NAME =
  process.env.AUTH_REFRESH_COOKIE_NAME ?? "refresh_token";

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

  const access = c.get(AUTH_COOKIE_NAME)?.value;
  if (access && !h.has("cookie"))
    h.set("cookie", `${AUTH_COOKIE_NAME}=${access}`);
  if (access && !h.has("authorization"))
    h.set("authorization", `Bearer ${access}`);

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
  const res = await fetch(new URL("/api/token/refresh", BASE), {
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
    c.delete(AUTH_COOKIE_NAME);
    c.delete(REFRESH_COOKIE_NAME);
    return false;
  }

  const setCookie = res.headers.get("set-cookie");
  const newAccess =
    getCookieValueFromSetCookieHeader(setCookie, AUTH_COOKIE_NAME) ??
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

  const newRefresh = getCookieValueFromSetCookieHeader(
    setCookie,
    REFRESH_COOKIE_NAME
  );
  if (newRefresh) {
    c.set(REFRESH_COOKIE_NAME, newRefresh, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: getJwtMaxAgeSeconds(newRefresh) ?? 60 * 60 * 24 * 30,
    });
  }
  return true;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const url = new URL(path, BASE);
  const h = await buildHeaders(init.headers);
  return fetch(url, { ...init, headers: h, cache: "no-store" });
}
