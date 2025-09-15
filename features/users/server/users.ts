"use server";

import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { User } from "@/types/user";
import { UserFormState } from "@/features/users/components/user-form";
import { setFlash } from "@/lib/flash";
import { createUserSchema, updateUserSchema } from "@/features/users/schemas";

export async function listUsers(params: { search?: string; page?: number }) {
  const queryString = new URLSearchParams();
  if (params.search) queryString.set("search", params.search);
  if (params.page) queryString.set("page", String(params.page));

  const res = await apiFetch(`/api/users?${queryString.toString()}`);
  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to fetch users." });
    return;
  }

  const { data, meta } = await res.json();
  return { data, meta };
}

export async function getUserByUUID(uuid: string) {
  const res = await apiFetch(`/api/users/${uuid}`);

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to fetch user." });
    return;
  }

  const user = await res.json();
  return user as User;
}

export async function deleteUserAction(
  uuid: string,
  returnTo = "/settings/users"
) {
  const res = await apiFetch(`/api/users/${uuid}`, { method: "DELETE" });

  if (!res.ok) {
    setFlash({ type: "error", message: "Error deleting user." });
    redirect(returnTo);
  }

  setFlash({ type: "success", message: "User deleted successfully!" });
  redirect(returnTo);
}

export async function createUserAction(
  _prev: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  const parsed = createUserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }

  const res = await apiFetch("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });

  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to create user." });
    return { ok: false, message: "Failed to create user." };
  }

  setFlash({ type: "success", message: "User created!" });
  redirect("/settings/users");
}

export async function updateUserAction(
  _prev: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  const parsed = updateUserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }

  const { uuid, ...rest } = parsed.data;
  const res = await apiFetch(`/api/users/${uuid}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(rest),
  });

  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to update user." });
    return { ok: false, message: "Failed to update user." };
  }

  setFlash({ type: "success", message: "User updated!" });
  redirect("/settings/users");
}
