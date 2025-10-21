import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { cookies } from "next/headers";
import { decodeJwt } from "jose";
import { randomUUID } from "crypto";

const BACKEND = new URL(process.env.BACKEND_URL!);
const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "access_token";

function getCookieValueFromSetCookieHeader(
  h: string | null | undefined,
  name: string
) {
  if (!h) return;
  const parts = h.split(/,(?=[^;=]+=[^;]+)/g);
  const re = new RegExp(`(?:^|\\s)${name}=([^;]+)`, "i");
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

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],
  pages: { signIn: "/login" },
  callbacks: {
    async signIn({ account }) {
      if (account?.provider === "google" && account.id_token) {
        const appInstanceId = randomUUID();
        const res = await fetch(new URL("api/sso/google", BACKEND), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ idToken: account.id_token, appInstanceId }),
          cache: "no-store",
        });
        if (!res.ok) {
          console.error("SSO exchange failed", res.status, await res.text());
          return "/login?error=sso_exchange_failed"; //TODO handle this error in login
        }

        const setCookie = res.headers.get("set-cookie");
        const backendJwt = getCookieValueFromSetCookieHeader(
          setCookie,
          AUTH_COOKIE_NAME
        );
        if (backendJwt) {
          const c = await cookies();
          const maxAge = getJwtMaxAgeSeconds(backendJwt);
          c.set(AUTH_COOKIE_NAME, backendJwt, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/api/auth/refresh",
            ...(typeof maxAge === "number" ? { maxAge } : {}),
          });
        }
      }
      return true;
    },
  },
});
