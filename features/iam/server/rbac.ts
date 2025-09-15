"use server";

import { User } from "@/features/users/types/user";

export async function can(user: User | null | undefined, permission: string) {
  if (!user?.role) return false;
  if (user?.role.permissions?.some((p) => p.name === permission)) return true;
  return false;
}
