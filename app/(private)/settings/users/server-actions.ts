"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { apiFetch } from "@/lib/api-fetch";
import { setFlash } from "@/lib/flash";
import { UserFormState } from "@/components/user-form";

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

const createSchema = z
  .object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(5),
    passwordConfirm: z.string().min(5),
    roleUUID: z.string().min(1),
  })
  .refine((d) => d.password === d.passwordConfirm, {
    path: ["passwordConfirm"],
    message: "Passwords do not match",
  });

export async function createUserAction(
  _prev: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  const parsed = createSchema.safeParse(Object.fromEntries(formData));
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

const updateSchema = z.object({
  uuid: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  roleUUID: z.string().min(1),
});

export async function updateUserAction(
  _prev: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  const parsed = updateSchema.safeParse(Object.fromEntries(formData));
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
