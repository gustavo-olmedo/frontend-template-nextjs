import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { Role } from "@/types/role";
import { Permission } from "@/types/permission";
import { setFlash } from "@/lib/flash";

export async function getRoles() {
  const res = await apiFetch("/api/roles");

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to fetch roles." });
    return;
  }

  const roles = await res.json();
  return roles as Role[];
}

export async function getRoleByUUID(uuid: string) {
  const res = await apiFetch(`/api/roles/${uuid}`);

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to fetch role." });
    return;
  }

  const role = await res.json();
  return role as Role;
}

export async function getPermissions() {
  const res = await apiFetch("/api/permissions");

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to fetch permissions." });
    return;
  }

  const permissions = await res.json();
  return permissions as Permission[];
}
