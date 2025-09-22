"use client";

import { User } from "@/types/user";
import { createContext, useContext } from "react";

const Ctx = createContext<User | undefined>(undefined);

export function CurrentUserProvider({
  value,
  children,
}: {
  value?: User;
  children: React.ReactNode;
}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCurrentUser() {
  const v = useContext(Ctx);
  if (v === undefined) {
    throw new Error("useCurrentUser must be used within CurrentUserProvider");
  }
  return v;
}
