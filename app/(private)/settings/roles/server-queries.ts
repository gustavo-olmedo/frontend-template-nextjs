import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { Role } from "@/types/role";
import { Permission } from "@/types/permission";

export async function getRoles() {
  const res = await apiFetch("/api/roles");

  if (res.status === 401) redirect("/login");
  if (!res.ok) throw new Error("Failed to fetch roles");

  const roles = await res.json();
  return roles as Role[];
}

export async function getPermissions() {
  const res = await apiFetch("/api/permissions");

  if (res.status === 401) redirect("/login");
  if (!res.ok) throw new Error("Failed to fetch permissions");

  const permissions = await res.json();
  return permissions as Permission[];
}
