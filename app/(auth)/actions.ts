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
