"use server";

import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { setFlash } from "@/lib/flash";
import { passwordSchema, profileInfoSchema } from "@/features/users/schemas";

import type { User } from "@/types/user";
import type { ProfileInfoFormState } from "@/features/users/components/profile-info-form";
import type { PasswordFormState } from "@/features/users/components/profile-password-form";
import type { AvatarFormState } from "@/features/users/components/profile-image-form";

export async function fetchCurrentUser() {
  const res = await apiFetch("/api/user");
  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to fetch profile." });
    return;
  }
  const user = await res.json();
  return user as User;
}

export async function updateProfileInfoAction(
  _prev: ProfileInfoFormState,
  formData: FormData
): Promise<ProfileInfoFormState> {
  const parsed = profileInfoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }

  const res = await apiFetch("/api/users/info", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({
      type: "error",
      message: "Failed to update profile information.",
    });
    return { ok: false, message: "Failed to update profile information." };
  }

  setFlash({ type: "success", message: "Profile updated." });
  return { ok: true };
}

export async function updateProfilePasswordAction(
  _prev: PasswordFormState,
  formData: FormData
): Promise<PasswordFormState> {
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }

  const res = await apiFetch("/api/users/password", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to update password." });
    return { ok: false, message: "Failed to update password." };
  }

  setFlash({ type: "success", message: "Password updated." });
  return { ok: true };
}

// Avatar (multipart)
const MAX_BYTES = 5 * 1024 * 1024;

export async function updateProfileAvatarAction(
  _prev: AvatarFormState,
  formData: FormData,
  returnTo = "/profile"
): Promise<AvatarFormState> {
  const file = formData.get("avatar") as File | null;
  if (!file) {
    return {
      ok: false,
      message: "No file provided.",
      fieldErrors: { avatar: ["Select a file"] },
    };
  }
  if (file.size > MAX_BYTES) {
    return {
      ok: false,
      message: "File too large.",
      fieldErrors: { avatar: ["Max 5MB"] },
    };
  }

  const body = new FormData();
  body.set("avatar", file, file.name);

  const res = await apiFetch("/api/users/avatar", {
    method: "PATCH",
    body,
  });

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to update profile image." });
    return { ok: false, message: "Failed to update profile image." };
  }

  setFlash({ type: "success", message: "Profile photo updated." });
  return { ok: true };
}
