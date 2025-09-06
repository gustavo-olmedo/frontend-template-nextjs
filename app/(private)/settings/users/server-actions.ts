"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api-fetch";
import { setFlash } from "@/lib/flash";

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
