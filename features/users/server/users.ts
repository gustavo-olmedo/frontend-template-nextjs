"use server";

import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { userSchema } from "@/types/user";
import { UserFormState } from "@/features/users/components/user-form";
import { setFlash } from "@/lib/flash";
import { createUserSchema, updateUserSchema } from "@/features/users/schemas";

export async function listUsers(params: { search?: string; page?: number }) {
  const queryString = new URLSearchParams();
  if (params.search) queryString.set("search", params.search);
  if (params.page) queryString.set("page", String(params.page));

  const res = await apiFetch(`/api/users?${queryString.toString()}`);
  if (res.status === 401) redirect("/login");
  if (res.status === 403) redirect("/home?error=forbidden");
  if (!res.ok) {
    throw new Error("Failed to fetch users.");
  }

  const { data, meta } = await res.json();
  return { data: userSchema.array().parse(data), meta };
}

export async function getUserById(id: string) {
  const res = await apiFetch(`/api/users/${id}`);

  if (res.status === 401) redirect("/login");
  if (res.status === 403) redirect("/home?error=forbidden");
  if (!res.ok) {
    throw new Error("Failed to fetch user.");
  }

  return userSchema.parse(await res.json());
}

export async function deleteUserAction(id: string) {
  const res = await apiFetch(`/api/users/${id}`, { method: "DELETE" });

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    await setFlash({ type: "error", message: "Error deleting user." });
    return;
  }

  await setFlash({ type: "success", message: "User deleted successfully!" });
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

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    await setFlash({ type: "error", message: "Failed to create user." });
    return { ok: false, message: "Failed to create user." };
  }

  await setFlash({ type: "success", message: "User created!" });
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

  const { id, ...rest } = parsed.data;
  const res = await apiFetch(`/api/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(rest),
  });

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    await setFlash({ type: "error", message: "Failed to update user." });
    return { ok: false, message: "Failed to update user." };
  }

  await setFlash({ type: "success", message: "User updated!" });
  redirect("/settings/users");
}
