"use server";

import { Role } from "@/types/role";
import { User } from "@/types/user";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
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

const createUserFormSchema = z
  .object({
    firstName: z.string(),
    lastName: z.string(),
    email: z.string().email(),
    password: z.string().min(5),
    passwordConfirm: z.string().min(5),
    roleUUID: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message:
      "Passwords do not match. Please re-enter your passwords and submit the form again",
    path: ["password", "passwordConfirm"],
  });

export interface CreateUserActionState {
  status:
    | "idle"
    | "in_progress"
    | "success"
    | "failed"
    | "user_exists"
    | "passwords_not_match"
    | "invalid_data";
  message?: string;
}

export const createUser = async (
  _: CreateUserActionState,
  formData: FormData
): Promise<CreateUserActionState> => {
  const cookieStore = cookies();
  const jwt = (await cookieStore).get("jwt")?.value;

  if (!jwt) {
    // Redirect to login if no JWT
    redirect("/login");
  }

  try {
    const form = {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      password: formData.get("password"),
      passwordConfirm: formData.get("passwordConfirm"),
      roleUUID: formData.get("roleUUID"),
    };

    const validatedValues = createUserFormSchema.safeParse(form);

    if (!validatedValues.success) {
      // TODO render correct message based on the input error
      // const message = validatedValues.error.issues[0]?.message;
      return {
        status: "invalid_data",
        // message
      };
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/settings/users`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: `jwt=${jwt}` },
        body: JSON.stringify(validatedValues.data),
      }
    );

    if (!res.ok) return { status: "failed" };

    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: "invalid_data" };
    }

    return { status: "failed" };
  }
};

const updateUserFormSchema = z.object({
  uuid: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  roleUUID: z.string(),
});

export interface UpdateUserActionState {
  status: "idle" | "in_progress" | "success" | "failed" | "invalid_data";
  message?: string;
}

export const updateUserInfo = async (
  _: UpdateUserActionState,
  formData: FormData
): Promise<UpdateUserActionState> => {
  const cookieStore = cookies();
  const jwt = (await cookieStore).get("jwt")?.value;

  if (!jwt) {
    // Redirect to login if no JWT
    redirect("/login");
  }

  try {
    const form = {
      uuid: formData.get("uuid"),
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      roleUUID: formData.get("roleUUID"),
    };

    const validatedValues = updateUserFormSchema.safeParse(form);

    if (!validatedValues.success) {
      // TODO render correct message based on the input error
      // const message = validatedValues.error.issues[0]?.message;
      return {
        status: "invalid_data",
        // message
      };
    }
    const uuid = validatedValues.data.uuid;
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/settings/users`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: `jwt=${jwt}` },
        body: JSON.stringify(validatedValues.data),
      }
    );

    if (!res.ok) return { status: "failed" };

    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: "invalid_data" };
    }

    return { status: "failed" };
  }
};

export interface GetRolesActionState {
  status: "idle" | "in_progress" | "success" | "failed" | "invalid_data";
  message?: string;
  data?: Role[];
}

export const getRoles = async (): Promise<GetRolesActionState> => {
  try {
    const cookieStore = await cookies();
    const jwt = cookieStore.get("jwt")?.value;

    if (!jwt) {
      return { status: "failed", message: "Missing authentication token" };
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/settings/roles`,
      {
        method: "GET",
        headers: {
          Cookie: `jwt=${jwt}`,
        },
      }
    );

    if (!res.ok) {
      return { status: "failed", message: "Failed fetching roles" };
    }

    const roles = await res.json();

    return { status: "success", data: roles };
  } catch (error) {
    console.error("Error fetching roles:", error);
    return { status: "failed", message: "Unexpected error fetching roles" };
  }
};

export interface GetUserActionState {
  status: "idle" | "in_progress" | "success" | "failed" | "invalid_data";
  message?: string;
  data?: User;
}

export const getUserByUUID = async (
  uuid: string
): Promise<GetUserActionState> => {
  try {
    const cookieStore = await cookies();
    const jwt = cookieStore.get("jwt")?.value;

    if (!jwt) {
      return { status: "failed", message: "Missing authentication token" };
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/settings/users/${uuid}`,
      {
        method: "GET",
        headers: {
          Cookie: `jwt=${jwt}`,
        },
      }
    );

    if (!res.ok) {
      return { status: "failed", message: "Failed fetching roles" };
    }

    const user = await res.json();

    return { status: "success", data: user };
  } catch (error) {
    console.error("Error fetching roles:", error);
    return { status: "failed", message: "Unexpected error fetching user" };
  }
};

export const deleteUser = async (
  uuid: string
): Promise<{
  status: "idle" | "in_progress" | "success" | "failed" | "invalid_data";
  message?: string;
}> => {
  try {
    const cookieStore = await cookies();
    const jwt = cookieStore.get("jwt")?.value;

    if (!jwt) {
      return { status: "failed", message: "Missing authentication token" };
    }

    if (!uuid) {
      console.error("Error removing user missing uuid");
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/settings/users/${uuid}`,
      {
        method: "DELETE",
        headers: {
          Cookie: `jwt=${jwt}`,
        },
      }
    );

    if (!res.ok) return { status: "failed" };

    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: "invalid_data" };
    }
    return { status: "failed" };
  }
};
