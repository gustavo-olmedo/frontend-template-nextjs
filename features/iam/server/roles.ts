"use server";

import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { setFlash } from "@/lib/flash";
import { createRoleSchema, updateRoleSchema } from "@/features/iam/schemas";
import { roleSchema } from "@/types/role";

export async function getRoles() {
  const res = await apiFetch("/api/roles");

  if (res.status === 401) redirect("/login");
  if (res.status === 403) redirect("/home?error=forbidden");
  if (!res.ok) {
    throw new Error("Failed to fetch roles.");
  }

  return roleSchema.array().parse(await res.json());
}

export async function getRoleById(id: string) {
  const res = await apiFetch(`/api/roles/${id}`);

  if (res.status === 401) redirect("/login");
  if (res.status === 403) redirect("/home?error=forbidden");
  if (!res.ok) {
    throw new Error("Failed to fetch role.");
  }

  return roleSchema.parse(await res.json());
}

export type RoleFieldErrors = Partial<{
  name: string[];
  permissionIds: string[];
  id: string[];
}>;

export type RoleFormState =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: RoleFieldErrors };

export async function deleteRoleAction(
  id: string,
  returnTo = "/settings/roles"
) {
  const res = await apiFetch(`/api/roles/${id}`, { method: "DELETE" });

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    await setFlash({ type: "error", message: "Error deleting role." });
    redirect(returnTo);
  }

  await setFlash({ type: "success", message: "Role deleted successfully!" });
  redirect(returnTo);
}

export async function createRoleAction(
  _prev: RoleFormState,
  formData: FormData
): Promise<RoleFormState> {
  const data = {
    name: String(formData.get("name") ?? ""),
    permissionIds: formData.getAll("permissionIds").map(String),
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

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    await setFlash({ type: "error", message: "Failed to create role." });
    return { ok: false, message: "Failed to create role." };
  }

  await setFlash({ type: "success", message: "Role created!" });
  redirect("/settings/roles");
}

export async function updateRoleAction(
  _prev: RoleFormState,
  formData: FormData
): Promise<RoleFormState> {
  const data = {
    id: String(formData.get("id") ?? ""),
    name: String(formData.get("name") ?? ""),
    permissionIds: formData.getAll("permissionIds").map(String),
  };

  const parsed = updateRoleSchema.safeParse(data);
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }

  const { id, ...payload } = parsed.data;

  const res = await apiFetch(`/api/roles/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    await setFlash({ type: "error", message: "Failed to update role." });
    return { ok: false, message: "Failed to update role." };
  }

  await setFlash({ type: "success", message: "Role updated!" });
  redirect("/settings/roles");
}
