import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { backendFetch } from "@/lib/backend-fetch";
import {
  APP_INSTANCE_COOKIE_NAME,
  getAuthTokens,
  persistAppInstanceId,
  setAuthCookies,
} from "@/lib/auth-cookies";

const BACKEND = new URL(process.env.BACKEND_URL!);

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: { signIn: "/login" },
  callbacks: {
    async signIn({ account }) {
      if (account?.provider === "google" && account.id_token) {
        const cookieStore = await cookies();
        const appInstanceId =
          cookieStore.get(APP_INSTANCE_COOKIE_NAME)?.value ?? randomUUID();
        const res = await backendFetch(new URL("api/sso/google", BACKEND), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            idToken: account.id_token,
            appInstanceId,
            platform: "web",
          }),
          cache: "no-store",
        });
        if (!res.ok) {
          console.error("SSO exchange failed", res.status, await res.text());
          return "/login?error=sso_exchange_failed"; //TODO handle this error in login
        }

        const { accessToken, refreshToken } = getAuthTokens(res.headers);
        if (!accessToken || !refreshToken) {
          console.error("SSO exchange did not return both auth cookies");
          return "/login?error=sso_exchange_failed";
        }

        setAuthCookies(cookieStore, { accessToken, refreshToken });
        persistAppInstanceId(cookieStore, appInstanceId);
      }
      return true;
    },
  },
});
