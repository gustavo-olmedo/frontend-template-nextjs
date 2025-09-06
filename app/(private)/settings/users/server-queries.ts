import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api-fetch";
import { Role } from "@/types/role";

export async function listUsers(params: { search?: string; page?: number }) {
  const queryString = new URLSearchParams();
  if (params.search) queryString.set("search", params.search);
  if (params.page) queryString.set("page", String(params.page));

  const res = await apiFetch(`/api/users?${queryString.toString()}`);
  if (res.status === 401) redirect("/login");
  if (!res.ok) throw new Error("Failed to fetch users.");

  const { data, meta } = await res.json();
  return { data, meta };
}

export async function getRoles() {
  const res = await apiFetch(`/api/roles`);

  if (res.status === 401) redirect("/login");
  if (!res.ok) throw new Error("Failed to fetch roles");

  const roles = (await res.json()) as Role[];
  return roles;
}
