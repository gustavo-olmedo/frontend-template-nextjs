import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const jwt = request.cookies.get("jwt")?.value;

  if (!jwt) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// ✅ Run the middleware on all routes EXCEPT:
// Static files (/_next/static)
// Optimized images (/_next/image)
// The favicon (/favicon.ico)
// Public auth pages (/login, /register)
// Auth-related API routes (/api/auth, /api/register and /api/login)

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|login|register|api/auth|api/login|api/register).*)",
  ],
};
