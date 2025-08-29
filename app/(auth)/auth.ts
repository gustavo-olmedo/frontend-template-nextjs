import { cookies } from "next/headers";
import NextAuth, { type Session } from "next-auth";
import { apiFetch } from "@/lib/api-fetch";

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  providers: [],
  callbacks: {
    async session({ session }: { session: Session }) {
      const cookieStore = await cookies();
      const jwt = cookieStore.get("jwt")?.value;

      if (!jwt) {
        console.warn("[auth] No JWT cookie found");
        return session;
      }

      try {
        const res = await apiFetch("/api/user");

        if (res.ok) {
          const user = await res.json();
          session.user = {
            uuid: user.uuid,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
          };
        }

        return session;
      } catch (err) {
        console.error("[auth] JWT verify failed:", err);
        cookieStore.set("jwt", "", { maxAge: 0, path: "/" });
        return session;
      }
    },
  },
});
