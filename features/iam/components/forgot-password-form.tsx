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
import { forgotPasswordAction } from "@/features/iam/server/auth";

export function ForgotPasswordForm() {
  const action = async (prev: AuthFormState, fd: FormData) => {
    return forgotPasswordAction(prev, fd);
  };

  const [state, formAction] = useActionState<AuthFormState, FormData>(action, {
    ok: true,
  });

  const fe = state.ok ? {} : state.fieldErrors ?? {};
  const formError = state.ok ? "" : state.message;

  return (
    <Form
      action={formAction}
      className="mx-auto w-full max-w-md md:max-w-lg lg:max-w-xl px-2 sm:px-4 md:px-6"
      noValidate
    >
      <ErrorBanner formError={formError} />
      <PendingFieldset>
        <div className="flex flex-col mb-4">
          <Label htmlFor="email" className="mb-2">
            Email address
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            aria-invalid={!!fe.email?.length}
            aria-describedby={fe.email?.length ? "email-error" : undefined}
          />
          <FirstError id="email-error" errors={fe.email} />
        </div>

        <div className="mt-6 md:mt-8 flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-center">
          <Button type="submit">Send reset link</Button>
        </div>
      </PendingFieldset>
    </Form>
  );
}
