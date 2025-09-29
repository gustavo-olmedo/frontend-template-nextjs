import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { cookies } from "next/headers";
import { decodeJwt } from "jose";

const BACKEND = new URL(process.env.BACKEND_URL!);
const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "jwt";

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

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  // Keep NextAuth’s own session as JWT; your backend JWT lives in a separate cookie.
  session: { strategy: "jwt" },

  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      // Ensures we receive an ID token (available as account.id_token)
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],

  pages: {
    signIn: "/login", // keep your existing route
  },

  callbacks: {
    /**
     * After Google completes, exchange the Google ID token for your backend JWT
     * and set the same httpOnly cookie the credentials flow uses.
     */
    async signIn({ account }) {
      if (account?.provider === "google" && account.id_token) {
        const res = await fetch(new URL("/sso/google", BACKEND), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ idToken: account.id_token }),
          cache: "no-store",
        });

        if (!res.ok) return false;

        const setCookie = res.headers.get("set-cookie");
        const backendJwt = getCookieValueFromSetCookieHeader(
          setCookie,
          AUTH_COOKIE_NAME
        );

        // Mirror backend JWT onto the frontend domain so browser requests can use it
        if (backendJwt) {
          const c = await cookies();
          const maxAge = getJwtMaxAgeSeconds(backendJwt);
          c.set(AUTH_COOKIE_NAME, backendJwt, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            ...(typeof maxAge === "number" ? { maxAge } : {}),
          });
        }

        return true;
      }
      return true;
    },
  },
});
