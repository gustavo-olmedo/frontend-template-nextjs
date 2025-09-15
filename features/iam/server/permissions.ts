import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { setFlash } from "@/lib/flash";
import { Permission } from "@/features/iam/types/permission";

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
