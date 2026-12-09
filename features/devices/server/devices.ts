"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { fetchCurrentUser } from "@/features/users/server/profile";
import { isAdmin } from "@/features/iam/server/rbac";
import { apiFetch } from "@/lib/api-fetch";
import { setFlash } from "@/lib/flash";
import { deviceSchema } from "@/types/device";

export async function listDevices() {
  const response = await apiFetch("/api/devices");

  if (response.status === 401) redirect("/login");
  if (!response.ok) throw new Error("Failed to fetch devices.");

  return deviceSchema.array().parse(await response.json());
}

export async function revokeDeviceAction(id: string) {
  const currentUser = await fetchCurrentUser();
  if (!isAdmin(currentUser)) redirect("/home?error=forbidden");

  const parsedId = deviceSchema.shape.id.safeParse(id);
  if (!parsedId.success) {
    await setFlash({ type: "error", message: "Invalid device identifier." });
    return;
  }

  const response = await apiFetch(`/api/devices/${parsedId.data}`, {
    method: "DELETE",
  });

  if (response.status === 401) redirect("/login");
  if (!response.ok) {
    await setFlash({ type: "error", message: "Failed to revoke device." });
    return;
  }

  await setFlash({ type: "success", message: "Device revoked." });
  revalidatePath("/settings/devices");
}
