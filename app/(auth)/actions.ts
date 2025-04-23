"use server";

import { cookies } from "next/headers";
import { z } from "zod";

const authFormSchema = z.object({
  email: z.string().email(),
  password: z.string().min(5),
});

export interface LoginActionState {
  status: "idle" | "in_progress" | "success" | "failed" | "invalid_data";
}

export const login = async (
  _: LoginActionState,
  formData: FormData
): Promise<LoginActionState> => {
  try {
    const values = authFormSchema.parse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(values),
    });

    if (!res.ok) return { status: "failed" };

    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      const currentCookies = await cookies();
      currentCookies.set("jwt", setCookie.split("jwt=")[1].split(";")[0], {
        httpOnly: true,
        path: "/",
        sameSite: "lax",
      });
    }

    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: "invalid_data" };
    }

    return { status: "failed" };
  }
};

const registerFormSchema = z
  .object({
    firstname: z.string(),
    lastname: z.string(),
    email: z.string().email(),
    password: z.string().min(5),
    confirmPassword: z.string().min(5),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message:
      "Passwords do not match. Please re-enter your passwords and submit the form again",
    path: ["password", "confirmPassword"],
  });

export interface RegisterActionState {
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

export const register = async (
  _: RegisterActionState,
  formData: FormData
): Promise<RegisterActionState> => {
  try {
    const form = {
      firstname: formData.get("firstname"),
      lastname: formData.get("lastname"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    };

    const validatedValues = registerFormSchema.safeParse(form);

    if (!validatedValues.success) {
      // TODO render correct message based on the input error
      // const message = validatedValues.error.issues[0]?.message;
      return {
        status: "invalid_data",
        // message
      };
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(validatedValues),
    });

    if (!res.ok) return { status: "failed" };

    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: "invalid_data" };
    }

    return { status: "failed" };
  }
};
