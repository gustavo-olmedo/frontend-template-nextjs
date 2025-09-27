"use server";

import { cookies } from "next/headers";
import type { cookies as cookiesFn } from "next/headers";

const KEY = "flash";
export type Flash = {
  id: string;
  type: "success" | "error" | "info";
  message: string;
};

export async function setFlash(input: Omit<Flash, "id"> | Flash) {
  const withId: Flash =
    "id" in input ? input : { id: crypto.randomUUID(), ...input };

  (await cookies()).set(KEY, encodeURIComponent(JSON.stringify(withId)), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 8, // short-live
    secure: process.env.NODE_ENV === "production",
  });
}

export async function peekFlash(): Promise<Flash | undefined> {
  const v = (await cookies()).get(KEY)?.value;
  if (!v) return;
  try {
    return JSON.parse(decodeURIComponent(v)) as Flash;
  } catch {
    return;
  }
}

type CookieStore = Awaited<ReturnType<typeof cookiesFn>>;

export async function setFlashWithCookie(
  cookieStore: CookieStore,
  input: Omit<Flash, "id"> | Flash
) {
  const withId: Flash =
    "id" in input ? input : { id: crypto.randomUUID(), ...input };
  cookieStore.set(KEY, encodeURIComponent(JSON.stringify(withId)), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 8,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function peekFlashFromCookie(
  cookieStore: CookieStore
): Promise<Flash | undefined> {
  const v = cookieStore.get(KEY)?.value;
  if (!v) return;
  try {
    return JSON.parse(decodeURIComponent(v)) as Flash;
  } catch {
    return;
  }
}
