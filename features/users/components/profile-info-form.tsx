"use client";

import Form from "next/form";
import { useActionState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ErrorBanner } from "@/components/forms/error-banner";
import { FirstError } from "@/components/forms/first-error";
import { PendingFieldset } from "@/components/forms/pending-fieldset";
import { SubmitButton } from "@/components/forms/submit-button";

export type ProfileInfoFieldErrors = Partial<{
  firstName: string[];
  lastName: string[];
  email: string[];
}>;

export type ProfileInfoFormState =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: ProfileInfoFieldErrors };

export type ProfileInfoAction = (
  prev: ProfileInfoFormState,
  formData: FormData
) => Promise<ProfileInfoFormState>;

export function ProfileInfoForm({
  action,
  defaults,
}: {
  action: ProfileInfoAction;
  defaults?: { firstName?: string; lastName?: string; email?: string };
}) {
  const [state, formAction] = useActionState<ProfileInfoFormState, FormData>(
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
              defaultValue={defaults?.firstName}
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
              defaultValue={defaults?.lastName}
              aria-invalid={!!fe.lastName?.length}
              aria-describedby={
                fe.lastName?.length ? "lastName-error" : undefined
              }
            />
            <FirstError id="lastName-error" errors={fe.lastName} />
          </div>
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
              defaultValue={defaults?.email}
              aria-invalid={!!fe.email?.length}
              aria-describedby={fe.email?.length ? "email-error" : undefined}
            />
            <FirstError id="email-error" errors={fe.email} />
          </div>
        </div>

        <div className="mt-6 md:mt-8 flex justify-end">
          <SubmitButton label="Update Information" />
        </div>
      </PendingFieldset>
    </Form>
  );
}
