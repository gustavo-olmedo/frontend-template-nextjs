"use server";

import { apiFetch } from "@/lib/api-fetch";
import { setFlash } from "@/lib/flash";
import { redirect } from "next/navigation";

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
