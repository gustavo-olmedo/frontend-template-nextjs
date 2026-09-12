import "server-only";

import { decodeJwt } from "jose";
import type { cookies } from "next/headers";

export const AUTH_COOKIE_NAME =
  process.env.AUTH_COOKIE_NAME ?? "access_token";
export const REFRESH_COOKIE_NAME =
  process.env.AUTH_REFRESH_COOKIE_NAME ?? "refresh_token";
export const APP_INSTANCE_COOKIE_NAME = "app_instance_id";

type CookieStore = Awaited<ReturnType<typeof cookies>>;
type HeadersWithSetCookie = Headers & { getSetCookie?: () => string[] };

export function getCookieFromResponse(
  responseHeaders: Headers,
  cookieName: string
): string | undefined {
  const headersWithSetCookie = responseHeaders as HeadersWithSetCookie;
  const values = headersWithSetCookie.getSetCookie?.() ?? [
    responseHeaders.get("set-cookie") ?? "",
  ];
  const escapedName = cookieName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?:^|,\\s*)${escapedName}=([^;]+)`, "i");

  for (const value of values) {
    const match = value.match(pattern);
    if (match?.[1]) return match[1];
  }
}

function getJwtMaxAgeSeconds(token: string, skewSeconds = 30) {
  try {
    const { exp } = decodeJwt(token) as { exp?: number };
    if (typeof exp !== "number") return;
    return Math.max(0, exp - Math.floor(Date.now() / 1000) - skewSeconds);
  } catch {
    return;
  }
}

export function getAuthTokens(responseHeaders: Headers) {
  return {
    accessToken: getCookieFromResponse(responseHeaders, AUTH_COOKIE_NAME),
    refreshToken: getCookieFromResponse(responseHeaders, REFRESH_COOKIE_NAME),
  };
}

export function setAuthCookies(
  cookieStore: CookieStore,
  tokens: { accessToken: string; refreshToken: string }
) {
  const base = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };

  cookieStore.set(AUTH_COOKIE_NAME, tokens.accessToken, {
    ...base,
    maxAge: getJwtMaxAgeSeconds(tokens.accessToken) ?? 15 * 60,
  });
  cookieStore.set(REFRESH_COOKIE_NAME, tokens.refreshToken, {
    ...base,
    maxAge: getJwtMaxAgeSeconds(tokens.refreshToken) ?? 30 * 24 * 60 * 60,
  });
}

export function clearAuthCookies(cookieStore: CookieStore) {
  cookieStore.delete(AUTH_COOKIE_NAME);
  cookieStore.delete(REFRESH_COOKIE_NAME);
  // Auth.js is only the Google OAuth broker; the backend session is canonical.
  cookieStore.delete("authjs.session-token");
  cookieStore.delete("__Secure-authjs.session-token");
}

export function persistAppInstanceId(cookieStore: CookieStore, id: string) {
  cookieStore.set(APP_INSTANCE_COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 365 * 24 * 60 * 60,
  });
}
