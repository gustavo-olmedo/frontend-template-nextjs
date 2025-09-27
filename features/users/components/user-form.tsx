"use client";

import Form from "next/form";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Save, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ErrorBanner } from "@/components/forms/error-banner";
import { PendingFieldset } from "@/components/forms/pending-fieldset";
import { FirstError } from "@/components/forms/first-error";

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

function SubmitButton({ isCreate }: { isCreate: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          {isCreate ? "Creating..." : "Updating..."}
        </>
      ) : (
        <>
          <Save className="w-4 h-4 mr-2" />
          {isCreate ? "Create User" : "Update User"}
        </>
      )}
    </Button>
  );
}

export function UserForm({
  action,
  roles,
  user,
  isCreate = true,
  children,
  credentialsEnabled = false,
}: {
  action: UserFormAction;
  roles?: Role[];
  user?: User;
  isCreate?: boolean;
  children?: React.ReactNode;
  credentialsEnabled?: boolean;
}) {
  const router = useRouter();

  const [state, formAction] = useActionState<UserFormState, FormData>(action, {
    ok: true,
  });
  const fe = state.ok ? {} : state.fieldErrors ?? {};
  const formError = state.ok ? "" : state.message;

  return (
    <Form action={formAction} noValidate className="space-y-6">
      {/* Keep update uuid for server action parity */}
      {user?.uuid ? (
        <input type="hidden" name="uuid" value={user.uuid} />
      ) : null}

      <ErrorBanner formError={formError} />

      {/* Card: User Information */}
      <Card>
        <CardHeader>
          <CardTitle>User Information</CardTitle>
        </CardHeader>
        <CardContent>
          <PendingFieldset>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* First name */}
              <div className="space-y-2">
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  className={`bg-muted ${
                    fe.firstName ? "border-destructive" : ""
                  }`}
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

              {/* Last name */}
              <div className="space-y-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  className={`bg-muted ${
                    fe.lastName ? "border-destructive" : ""
                  }`}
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
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  name="email"
                  className={`bg-muted ${fe.email ? "border-destructive" : ""}`}
                  type="email"
                  placeholder="user@mail.com"
                  autoComplete="email"
                  required
                  defaultValue={user?.email}
                  aria-invalid={!!fe.email?.length}
                  aria-describedby={
                    fe.email?.length ? "email-error" : undefined
                  }
                />
                <FirstError id="email-error" errors={fe.email} />
              </div>
            </div>
          </PendingFieldset>
        </CardContent>
      </Card>

      {/* Card: Credentials (create only) */}
      {credentialsEnabled && isCreate && (
        <Card>
          <CardHeader>
            <CardTitle>Credentials</CardTitle>
            <p className="text-sm text-muted-foreground">
              Set the initial password for this user
            </p>
          </CardHeader>
          <CardContent>
            <PendingFieldset>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    className={`bg-muted ${
                      fe.password ? "border-destructive" : ""
                    }`}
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

                {/* Confirm Password */}
                <div className="space-y-2">
                  <Label htmlFor="passwordConfirm">Confirm password</Label>
                  <Input
                    id="passwordConfirm"
                    name="passwordConfirm"
                    className={`bg-muted ${
                      fe.passwordConfirm ? "border-destructive" : ""
                    }`}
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
              </div>
            </PendingFieldset>
          </CardContent>
        </Card>
      )}

      {/* Card: Role */}
      {(isCreate || user?.role?.uuid) && (
        <Card>
          <CardHeader>
            <CardTitle>Role</CardTitle>
            <p className="text-sm text-muted-foreground">
              Choose the role that grants this user the right permissions
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <PendingFieldset>
              <div className="space-y-2">
                <Label htmlFor="roleUUID">Role</Label>
                <Select
                  name="roleUUID"
                  defaultValue={user?.role?.uuid}
                  required
                >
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
            </PendingFieldset>

            {/* Optional divider to mirror RoleForm’s info blocks */}
            <Separator className="hidden md:block" />
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/settings/users")}
        >
          Cancel
        </Button>
        <SubmitButton isCreate={isCreate} />
      </div>

      {/* If you pass extra children (e.g., a DangerZone), it sits below actions */}
      {children}
    </Form>
  );
}
