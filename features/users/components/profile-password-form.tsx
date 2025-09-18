"use client";

import Form from "next/form";
import { useActionState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ErrorBanner } from "@/components/forms/error-banner";
import { FirstError } from "@/components/forms/first-error";
import { PendingFieldset } from "@/components/forms/pending-fieldset";
import { SubmitButton } from "@/components/forms/submit-button";

export type PasswordFieldErrors = Partial<{
  password: string[];
  passwordConfirm: string[];
}>;

export type PasswordFormState =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: PasswordFieldErrors };

export type PasswordAction = (
  prev: PasswordFormState,
  formData: FormData
) => Promise<PasswordFormState>;

export function ProfilePasswordForm({ action }: { action: PasswordAction }) {
  const [state, formAction] = useActionState<PasswordFormState, FormData>(
    action,
    { ok: true }
  );
  const fe = state.ok ? {} : state.fieldErrors ?? {};
  const formError = state.ok ? "" : state.message;

  return (
    <Form
      action={formAction}
      noValidate
      className="mx-auto w-full max-w-2xl px-2 sm:px-4 md:px-6"
    >
      <ErrorBanner formError={formError} />
      <PendingFieldset>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div className="flex flex-col">
            <Label htmlFor="password" className="mb-2">
              New password
            </Label>
            <Input
              id="password"
              name="password"
              className="bg-muted"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              required
              data-1p-ignore
              aria-invalid={!!fe.password?.length}
              aria-describedby={
                fe.password?.length ? "password-error" : undefined
              }
            />
            <FirstError id="password-error" errors={fe.password} />
          </div>
          <div className="flex flex-col">
            <Label htmlFor="passwordConfirm" className="mb-2">
              Confirm password
            </Label>
            <Input
              id="passwordConfirm"
              name="passwordConfirm"
              className="bg-muted"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              required
              data-1p-ignore
              aria-invalid={!!fe.passwordConfirm?.length}
              aria-describedby={
                fe.passwordConfirm?.length ? "passwordConfirm-error" : undefined
              }
            />
            <FirstError
              id="passwordConfirm-error"
              errors={fe.passwordConfirm}
            />
          </div>
        </div>

        <div className="mt-6 md:mt-8 flex justify-end">
          <SubmitButton label="Update Password" />
        </div>
      </PendingFieldset>
    </Form>
  );
}
