"use client";

import Form from "next/form";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

import type { Role } from "@/types/role";
import type { User } from "@/types/user";

export type FieldErrors = Partial<{
  firstName: string[];
  lastName: string[];
  email: string[];
  password: string[];
  passwordConfirm: string[];
  roleUUID: string[];
  uuid: string[];
}>;

export type UserFormState =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: FieldErrors };

export type UserFormAction = (
  prev: UserFormState,
  formData: FormData
) => Promise<UserFormState>;

function FirstError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p id={id} className="mt-1 text-xs text-red-600">
      {errors[0]}
    </p>
  );
}

function PendingFieldset({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <fieldset disabled={pending}>{children}</fieldset>;
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full md:w-auto cursor-pointer"
    >
      {pending ? "Saving..." : label}
    </Button>
  );
}

export function UserForm({
  action,
  roles,
  user,
  isCreate = true,
  submitLabel = isCreate ? "Create" : "Update",
  children,
}: {
  action: UserFormAction;
  roles?: Role[];
  user?: User;
  isCreate?: boolean;
  submitLabel?: string;
  children?: React.ReactNode;
}) {
  const [state, formAction] = useActionState<UserFormState, FormData>(action, {
    ok: true,
  });
  const fe = state.ok ? {} : state.fieldErrors ?? {};
  const formError = state.ok ? "" : state.message;

  return (
    <Form
      action={formAction}
      noValidate
      className="
        mx-auto w-full
        max-w-lg md:max-w-2xl
        px-4 md:px-6
      "
    >
      {/* Optional heading slot could sit above this Form in the page */}

      {/* Error banner */}
      {formError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      <PendingFieldset>
        {user?.uuid && <input type="hidden" name="uuid" value={user.uuid} />}

        {/* Fields grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {/* First / Last */}
          <div className="flex flex-col">
            <Label htmlFor="firstName" className="mb-2">
              First name
            </Label>
            <Input
              id="firstName"
              name="firstName"
              className="bg-muted"
              type="text"
              placeholder="First name"
              autoComplete="given-name"
              required
              autoFocus
              defaultValue={user?.firstName}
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
              type="text"
              placeholder="Last name"
              autoComplete="family-name"
              required
              defaultValue={user?.lastName}
              aria-invalid={!!fe.lastName?.length}
              aria-describedby={
                fe.lastName?.length ? "lastName-error" : undefined
              }
            />
            <FirstError id="lastName-error" errors={fe.lastName} />
          </div>

          {/* Email (full width) */}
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
              defaultValue={user?.email}
              aria-invalid={!!fe.email?.length}
              aria-describedby={fe.email?.length ? "email-error" : undefined}
            />
            <FirstError id="email-error" errors={fe.email} />
          </div>

          {/* Passwords (create only) */}
          {isCreate && (
            <>
              <div className="flex flex-col">
                <Label htmlFor="password" className="mb-2">
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  className="bg-muted"
                  placeholder="Password"
                  type="password"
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
                  placeholder="Confirm password"
                  type="password"
                  autoComplete="new-password"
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
            </>
          )}

          {/* Role (full width) */}
          {(isCreate || user?.role?.uuid) && (
            <div className="md:col-span-2 flex flex-col">
              <Label htmlFor="roleUUID" className="mb-2">
                Role
              </Label>
              <Select name="roleUUID" defaultValue={user?.role?.uuid} required>
                <SelectTrigger
                  id="roleUUID"
                  aria-label="Role"
                  className="capitalize w-full cursor-pointer bg-muted"
                >
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent className="w-[--radix-select-trigger-width]">
                  {roles?.map((role) => (
                    <SelectItem
                      key={role.uuid}
                      value={role.uuid}
                      className="capitalize"
                    >
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FirstError id="roleUUID-error" errors={fe.roleUUID} />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse gap-3 md:mt-8 md:flex-row md:items-center justify-between">
          {/* Children first on mobile so Cancel sits under primary */}
          <SubmitButton label={submitLabel} />
          {children}
        </div>
      </PendingFieldset>
    </Form>
  );
}
