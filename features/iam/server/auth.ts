"use server";

import { cookies, headers } from "next/headers";
import { decodeJwt } from "jose";
import { redirect } from "next/navigation";
import { randomUUID } from "crypto";

import { setFlash, setFlashWithCookie } from "@/lib/flash";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
} from "@/features/iam/schemas";

export type AuthFormState =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: Record<string, string[]> };

const BACKEND = new URL(process.env.BACKEND_URL!);
const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "access_token";
const AUTH_REFRESH_COOKIE_NAME =
  process.env.AUTH_REFRESH_COOKIE_NAME ?? "refresh_token";

function getCookieValueFromSetCookieHeader(
  headerValue: string | null | undefined,
  cookieName: string
): string | undefined {
  if (!headerValue) return;
  // split multiple Set-Cookie entries if present
  const parts = headerValue.split(/,(?=[^;=]+=[^;]+)/g);
  const re = new RegExp(`(?:^|\\s)${cookieName}=([^;]+)`, "i");
  for (const p of parts) {
    const m = p.match(re);
    if (m?.[1]) return m[1];
  }
}

function getJwtMaxAgeSeconds(
  token: string,
  skewSeconds = 30
): number | undefined {
  try {
    const { exp } = decodeJwt(token) as { exp?: number };
    if (typeof exp !== "number") return;
    const now = Math.floor(Date.now() / 1000);
    return Math.max(0, exp - now - skewSeconds);
  } catch {
    return;
  }
}

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
  redirectTo = "/home"
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }
  const appInstanceId = randomUUID();
  const h = await headers();
  const res = await fetch(new URL("/api/login", BACKEND), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "accept-language": h.get("accept-language") ?? "",
      "user-agent": h.get("user-agent") ?? "",
    },
    body: JSON.stringify({ ...parsed.data, appInstanceId }),
    cache: "no-store",
  });

  if (!res.ok) {
    const msg =
      res.status === 404
        ? "User not found"
        : res.status === 400
        ? "Invalid credentials"
        : "Login failed";
    return { ok: false, message: msg };
  }

  const token = getCookieValueFromSetCookieHeader(
    res.headers.get("set-cookie"),
    AUTH_COOKIE_NAME
  );
  if (!token) {
    return { ok: false, message: "Auth token missing in response." };
  }

  const maxAge = getJwtMaxAgeSeconds(token);
  const c = await cookies();
  c.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(typeof maxAge === "number" ? { maxAge } : {}),
  });

  const refreshToken = getCookieValueFromSetCookieHeader(
    res.headers.get("set-cookie"),
    AUTH_REFRESH_COOKIE_NAME
  );

  if (!refreshToken) {
    return { ok: false, message: "Refresh token missing in response." };
  }

  const maxAgeRefresh = getJwtMaxAgeSeconds(refreshToken);
  c.set(AUTH_REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(typeof maxAgeRefresh === "number" ? { maxAge: maxAgeRefresh } : {}),
  });

  const data = await res.json();
  const displayName = data?.user?.firstName ?? data?.user?.email;

  setFlash({
    type: "success",
    message: displayName
      ? `Welcome back, ${displayName}!`
      : "Signed in successfully.",
  });
  redirect(redirectTo);
}

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }

  const h = await headers();
  const res = await fetch(new URL("/api/register", BACKEND), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "accept-language": h.get("accept-language") ?? "",
      "user-agent": h.get("user-agent") ?? "",
    },
    body: JSON.stringify(parsed.data),
    cache: "no-store",
  });

  if (res.status === 409) {
    return { ok: false, message: "Account already exists" };
  }
  if (!res.ok) {
    return { ok: false, message: "Failed to create account" };
  }

  const cookie = await cookies();
  setFlashWithCookie(cookie, {
    type: "success",
    message: "Account created! Please sign in.",
  });
  redirect("/login");
}

export async function logoutAction(): Promise<void> {
  const c = await cookies();
  const refreshToken = c.get(AUTH_REFRESH_COOKIE_NAME)?.value;
  const h = await headers();
  const res = await fetch(new URL("/api/logout", BACKEND), {
    method: "POST",
    headers: {
      "accept-language": h.get("accept-language") ?? "",
      "user-agent": h.get("user-agent") ?? "",
      ...(refreshToken
        ? { cookie: `${AUTH_REFRESH_COOKIE_NAME}=${refreshToken}` }
        : {}),
    },
    cache: "no-store",
  });

  c.delete(AUTH_COOKIE_NAME);
  c.delete(AUTH_REFRESH_COOKIE_NAME);

  if (!res.ok) {
    setFlash({
      type: "error",
      message: "Signed out locally, but the server session could not be revoked.",
    });
  }

  redirect("/");
}

export async function setPasswordAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");
  const type = String(formData.get("type") ?? "invite");

  if (!token) return { ok: false, message: "Missing token." };
  if (!password || !passwordConfirm)
    return { ok: false, message: "Please fill both password fields." };
  if (password !== passwordConfirm)
    return { ok: false, message: "Passwords do not match." };
  if (password.length < 8)
    return { ok: false, message: "Password must be at least 8 characters." };

  const h = await headers();
  const res = await fetch(new URL("/api/set-password", BACKEND), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "accept-language": h.get("accept-language") ?? "",
      "user-agent": h.get("user-agent") ?? "",
    },
    body: JSON.stringify({ token, password, passwordConfirm, type }),
    cache: "no-store",
  });

  if (!res.ok) {
    const msg =
      res.status === 400
        ? "Invalid or expired link."
        : res.status === 404
        ? "User not found."
        : "Failed to set password.";
    return { ok: false, message: msg };
  }

  const cookie = await cookies();
  const operationMsg = type === "invite" ? "created" : "updated";
  setFlashWithCookie(cookie, {
    type: "success",
    message: `Password ${operationMsg}. Please sign in.`,
  });
  redirect("/login");
}

export async function forgotPasswordAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors, formErrors } = parsed.error.flatten();
    return { ok: false, message: formErrors[0], fieldErrors };
  }

  const h = await headers();
  const res = await fetch(new URL("/api/forgot-password", BACKEND), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "accept-language": h.get("accept-language") ?? "",
      "user-agent": h.get("user-agent") ?? "",
    },
    body: JSON.stringify(parsed.data),
    cache: "no-store",
  });

  // We don't leak user existence. On any backend outcome,
  // show the same success flash unless it’s a hard failure.
  if (!res.ok) {
    return { ok: false, message: "Failed to start password reset" };
  }

  const cookieStore = await cookies();
  setFlashWithCookie(cookieStore, {
    type: "success",
    message: "If that email exists, we've sent a link to reset your password.",
  });
  redirect("/login");
}
