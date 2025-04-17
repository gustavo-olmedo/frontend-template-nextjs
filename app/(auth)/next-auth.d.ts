import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      uuid: string;
      email: string;
      firstName: string;
      lastName: string;
      role: {
        uuid: string;
      };
    };
  }
}
