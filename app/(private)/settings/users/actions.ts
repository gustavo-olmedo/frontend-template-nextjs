"use server";

import { User } from "@/types/user";
import { cookies } from "next/headers";
import { z } from "zod";

const usersFilterSchema = z.object({
  search: z.string().optional(),
  page: z.string().optional(),
});

export interface GetUsersActionState {
  status: "idle" | "in_progress" | "success" | "failed" | "invalid_data";
  message?: string;
  data?: User[];
  meta?: {
    total: number;
    page: number;
    lastPage: number;
  };
}

export const getUsers = async (
  _: GetUsersActionState,
  formData: FormData
): Promise<GetUsersActionState> => {
  try {
    const values = usersFilterSchema.parse({
      search: formData.get("search") || undefined,
      page: formData.get("page") || undefined,
    });

    const searchParams = new URLSearchParams();
    if (values.search) searchParams.append("search", values.search);
    if (values.page) searchParams.append("page", values.page);

    const cookieStore = await cookies();
    const jwt = cookieStore.get("jwt")?.value;

    if (!jwt) {
      return { status: "failed", message: "Missing authentication token" };
    }

    const res = await fetch(
      `${
        process.env.NEXT_PUBLIC_APP_URL
      }/api/settings/users?${searchParams.toString()}`,
      {
        method: "GET",
        headers: {
          Cookie: `jwt=${jwt}`,
        },
      }
    );

    if (!res.ok) {
      return { status: "failed", message: "Failed fetching users" };
    }
    const { data, meta } = await res.json();
    return { status: "success", data, meta };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: "invalid_data", message: "Invalid filter data" };
    }

    console.error("Error fetching users:", error);
    return { status: "failed", message: "Unexpected error fetching users" };
  }
};
