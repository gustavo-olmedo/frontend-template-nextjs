"use client";

import Form from "next/form";
import { useActionState } from "react";

import { ErrorBanner } from "@/components/forms/error-banner";
import { PendingFieldset } from "@/components/forms/pending-fieldset";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FirstError } from "@/components/forms/first-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { cn } from "@/lib/utils";

export type FieldErrors = Partial<{
  firstName: string[];
  lastName: string[];
  email: string[];
  password: string[];
  passwordConfirm: string[];
}>;

export type AuthFormState =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: FieldErrors };

export type AuthFormAction = (
  prev: AuthFormState,
  formData: FormData
) => Promise<AuthFormState>;

export function AuthForm({
  mode,
  action,
  submitLabel, // now optional
  defaultEmail = "",
  children,
  className,
}: {
  mode: "login" | "register";
  action: AuthFormAction;
  submitLabel?: string;
  defaultEmail?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const [state, formAction] = useActionState<AuthFormState, FormData>(action, {
    ok: true,
  });
  const fe = state.ok ? {} : state.fieldErrors ?? {};
  const formError = state.ok ? "" : state.message;
  const isRegister = mode === "register";
  const computedSubmit = submitLabel ?? (isRegister ? "Sign up" : "Sign in");

  return (
    <Form
      action={formAction}
      noValidate
      className={cn(
        "mx-auto w-full max-w-md md:max-w-lg lg:max-w-xl px-2 sm:px-4 md:px-6",
        className
      )}
    >
      <ErrorBanner formError={formError} />

      <PendingFieldset>
        {/* Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-2">
          {isRegister && (
            <>
              <div className="flex flex-col">
                <Label htmlFor="firstName" className="mb-2">
                  First name
                </Label>
                <Input
                  id="firstName"
                  name="firstName"
                  className="bg-muted"
                  placeholder="First name"
                  autoComplete="given-name"
                  required
                  autoFocus
                  aria-invalid={!!fe.firstName?.length}
                  aria-describedby={
                    fe.firstName?.length ? "firstName-error" : undefined
                  }
                />
                <FirstError id="firstName-error" errors={fe.firstName} />
              </div>

              <div className="flex flex-col">
                <Label htmlFor="lastName" className="mb-2">
                  Last name
                </Label>
                <Input
                  id="lastName"
                  name="lastName"
                  className="bg-muted"
                  placeholder="Last name"
                  autoComplete="family-name"
                  required
                  aria-invalid={!!fe.lastName?.length}
                  aria-describedby={
                    fe.lastName?.length ? "lastName-error" : undefined
                  }
                />
                <FirstError id="lastName-error" errors={fe.lastName} />
              </div>
            </>
          )}

          {/* Email: always full width on md+ */}
          <div className="md:col-span-2 flex flex-col">
            <Label htmlFor="email" className="mb-2">
              Email address
            </Label>
            <Input
              id="email"
              name="email"
              className="bg-muted"
              type="email"
              placeholder="user@mail.com"
              autoComplete="email"
              required
              {...(!isRegister ? { autoFocus: true } : {})}
              defaultValue={defaultEmail}
              aria-invalid={!!fe.email?.length}
              aria-describedby={fe.email?.length ? "email-error" : undefined}
            />
            <FirstError id="email-error" errors={fe.email} />
          </div>

          {/* Password */}
          <div
            className={
              isRegister ? "flex flex-col" : "md:col-span-2 flex flex-col"
            }
          >
            <Label htmlFor="password" className="mb-2">
              Password
            </Label>
            <Input
              id="password"
              name="password"
              className="bg-muted"
              type="password"
              placeholder="••••••••"
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              data-1p-ignore
              aria-invalid={!!fe.password?.length}
              aria-describedby={
                fe.password?.length ? "password-error" : undefined
              }
            />
            <FirstError id="password-error" errors={fe.password} />
          </div>

          {/* Confirm (register only) */}
          {isRegister && (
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
                required
                data-1p-ignore
                aria-invalid={!!fe.passwordConfirm?.length}
                aria-describedby={
                  fe.passwordConfirm?.length
                    ? "passwordConfirm-error"
                    : undefined
                }
              />
              <FirstError
                id="passwordConfirm-error"
                errors={fe.passwordConfirm}
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 md:mt-8 flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-center">
          {children}
          <SubmitButton label={computedSubmit} />
        </div>
      </PendingFieldset>
    </Form>
  );
}
