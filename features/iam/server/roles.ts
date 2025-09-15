"use server";

import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { setFlash } from "@/lib/flash";
import { createRoleSchema, updateRoleSchema } from "@/features/iam/schemas";
import { Role } from "@/features/iam/types/role";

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

export type RoleFieldErrors = Partial<{
  name: string[];
  permissionUUIDs: string[];
  uuid: string[];
}>;

export type RoleFormState =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: RoleFieldErrors };

export async function deleteRoleAction(
  uuid: string,
  returnTo = "/settings/roles"
) {
  const res = await apiFetch(`/api/roles/${uuid}`, { method: "DELETE" });

  if (!res.ok) {
    setFlash({ type: "error", message: "Error deleting role." });
    redirect(returnTo);
  }

  setFlash({ type: "success", message: "Role deleted successfully!" });
  redirect(returnTo);
}

export async function createRoleAction(
  _prev: RoleFormState,
  formData: FormData
): Promise<RoleFormState> {
  const data = {
    name: String(formData.get("name") ?? ""),
    permissionUUIDs: formData.getAll("permissionUUIDs").map(String),
  };

  const parsed = createRoleSchema.safeParse(data);
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }

  const res = await apiFetch("/api/roles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });

  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to create role." });
    return { ok: false, message: "Failed to create role." };
  }

  setFlash({ type: "success", message: "Role created!" });
  redirect("/settings/roles");
}

export async function updateRoleAction(
  _prev: RoleFormState,
  formData: FormData
): Promise<RoleFormState> {
  const data = {
    uuid: String(formData.get("uuid") ?? ""),
    name: String(formData.get("name") ?? ""),
    permissionUUIDs: formData.getAll("permissionUUIDs").map(String),
  };

  const parsed = updateRoleSchema.safeParse(data);
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }

  const { uuid, ...payload } = parsed.data;

  const res = await apiFetch(`/api/roles/${uuid}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to fetch role." });
    return { ok: false, message: "Failed to update role." };
  }

  setFlash({ type: "success", message: "Role updated!" });
  redirect("/settings/roles");
}
