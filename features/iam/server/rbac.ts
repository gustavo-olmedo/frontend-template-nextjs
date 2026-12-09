import type { User } from "@/types/user";

export function can(user: User | null | undefined, permission: string) {
  if (!user?.role) return false;
  return user.role.permissions?.some((p) => p.name === permission) ?? false;
}

export function canView(user: User | null | undefined, resource: string) {
  return can(user, `view_${resource}`) || can(user, `edit_${resource}`);
}

export function canEdit(user: User | null | undefined, resource: string) {
  return can(user, `edit_${resource}`);
}

export function isAdmin(user: User | null | undefined) {
  return user?.role?.name.toLowerCase() === "admin";
}
