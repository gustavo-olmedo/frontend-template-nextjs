import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { permissionSchema } from "@/types/permission";

export async function getPermissions() {
  const res = await apiFetch("/api/permissions");

  if (res.status === 401) redirect("/login");
  if (res.status === 403) redirect("/home?error=forbidden");
  if (!res.ok) {
    throw new Error("Failed to fetch permissions.");
  }

  return permissionSchema.array().parse(await res.json());
}
