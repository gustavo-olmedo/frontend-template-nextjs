import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decodeJwt } from "jose";

const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "access_token";
const AUTH_REFRESH_COOKIE_NAME =
  process.env.AUTH_REFRESH_COOKIE_NAME ?? "refresh_token";
const PUBLIC_ROUTES = new Set([
  "/",
  "/login",
  "/register",
  "/set-password",
  "/forgot-password",
]);

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_ROUTES.has(pathname)) return NextResponse.next();

  const accessToken = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const refreshToken = request.cookies.get(AUTH_REFRESH_COOKIE_NAME)?.value;

  // No tokens at all -> redirect
  if (!accessToken && !refreshToken) return redirectToLogin(request);

  // Access present and still valid -> proceed
  if (accessToken && !isTokenExpired(accessToken)) {
    return NextResponse.next();
  }

  // Access missing or expired: we rely on refresh if present
  if (refreshToken && !isTokenExpired(refreshToken)) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/auth/refresh";
    url.searchParams.set("returnTo", pathname + search);
    return NextResponse.redirect(url);
  }

  // No refresh -> redirect
  return redirectToLogin(request);
}

function isTokenExpired(jwt: string): boolean {
  try {
    const payload = decodeJwt(jwt);
    return typeof payload.exp !== "number" || Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

function redirectToLogin(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  url.searchParams.set(
    "redirect",
    request.nextUrl.pathname + request.nextUrl.search
  );
  return NextResponse.redirect(url);
}

// ✅ Run the middleware on all routes EXCEPT:
// Static files (/_next/static)
// Optimized images (/_next/image)
// The favicon (/favicon.ico)
// Public auth pages (/, /login, /register, /set-password, /forgot-password)
// Auth-related API routes (/api/auth, /api/auth/refresh, /api/register and /api/login)

export const config = {
  matcher: [
    "/((?!api/auth|api/devices/heartbeat|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
