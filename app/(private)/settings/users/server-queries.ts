import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { Role } from "@/types/role";
import { User } from "@/types/user";
import { setFlash } from "@/lib/flash";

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

export async function getRoles() {
  const res = await apiFetch(`/api/roles`);

  if (res.status === 401) redirect("/login");
  if (!res.ok) {
    setFlash({ type: "error", message: "Failed to fetch roles." });
    return;
  }

  const roles = (await res.json()) as Role[];
  return roles;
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
