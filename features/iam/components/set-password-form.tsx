"use client";

import Form from "next/form";
import { useActionState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/forms/error-banner";
import { PendingFieldset } from "@/components/forms/pending-fieldset";
import { FirstError } from "@/components/forms/first-error";
import type { AuthFormState } from "@/features/iam/server/auth";
import { setPasswordAction } from "@/features/iam/server/auth";

export function SetPasswordForm({
  token,
  type = "invite",
}: {
  token: string;
  type: "invite" | "reset";
}) {
  const action = async (prev: AuthFormState, fd: FormData) => {
    if (!fd.get("token") && token) fd.set("token", token);
    fd.set("type", type);
    return setPasswordAction(prev, fd);
  };

  const [state, formAction] = useActionState<AuthFormState, FormData>(action, {
    ok: true,
  });

  const fe = state.ok ? {} : state.fieldErrors ?? {};
  const formError = state.ok ? "" : state.message;

  return (
    <Form
      action={formAction}
      className="
        mx-auto w-full
        max-w-md md:max-w-lg lg:max-w-xl
        px-2 sm:px-4 md:px-6
      "
      noValidate
    >
      <ErrorBanner formError={formError} />
      <input type="hidden" name="token" value={token} />

      <PendingFieldset>
        <div className="flex flex-col mb-4">
          <Label htmlFor="password" className="mb-2">
            New password
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            required
            aria-invalid={!!fe.password?.length}
            aria-describedby={
              fe.password?.length ? "password-error" : undefined
            }
          />
          <FirstError id="password-error" errors={fe.password} />
        </div>

        <div className="flex flex-col">
          <Label htmlFor="passwordConfirm" className="mb-2">
            Confirm new password
          </Label>
          <Input
            id="passwordConfirm"
            name="passwordConfirm"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            required
            aria-invalid={!!fe.passwordConfirm?.length}
            aria-describedby={
              fe.passwordConfirm?.length ? "passwordConfirm-error" : undefined
            }
          />
          <FirstError id="passwordConfirm-error" errors={fe.passwordConfirm} />
        </div>
        <div className="mt-6 md:mt-8 flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-center">
          <Button type="submit">Set password</Button>
        </div>
      </PendingFieldset>
    </Form>
  );
}
