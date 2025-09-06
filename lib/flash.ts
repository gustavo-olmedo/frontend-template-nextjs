import { cookies } from "next/headers";

const KEY = "flash";
export type Flash = { type: "success" | "error" | "info"; message: string };

export async function setFlash(flash: Flash) {
  (await cookies()).set(KEY, encodeURIComponent(JSON.stringify(flash)), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 10, // short-live
  });
}

export async function readFlash(): Promise<Flash | undefined> {
  const _cookies = await cookies();
  const value = _cookies.get(KEY)?.value;
  if (!value) return;
  _cookies.delete(KEY);
  return JSON.parse(decodeURIComponent(value)) as Flash;
}
