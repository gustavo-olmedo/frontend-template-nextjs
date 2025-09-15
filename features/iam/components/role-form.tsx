"use client";

import Form from "next/form";
import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Save, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { FirstError } from "@/components/ui/forms/first-error";
import { ErrorBanner } from "@/components/ui/forms/error-banner";

import { RoleFormState } from "@/features/iam/server/roles";
import type { Permission } from "@/types/permission";
import type { Role } from "@/types/role";

export type RoleFormAction = (
  prev: RoleFormState,
  formData: FormData
) => Promise<RoleFormState>;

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
          {isCreate ? "Create Role" : "Update Role"}
        </>
      )}
    </Button>
  );
}

export function RoleForm({
  action,
  permissions = [],
  role,
}: {
  action: RoleFormAction;
  permissions?: Permission[];
  role?: Role;
}) {
  const router = useRouter();

  const [state, formAction] = useActionState<RoleFormState, FormData>(action, {
    ok: true,
  });
  const fe = state.ok ? {} : state.fieldErrors ?? {};
  const formError = state.ok ? "" : state.message;

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(
    role?.permissions?.map((p) => p.uuid) ?? []
  );

  const handlePermissionChange = (permissionUuid: string, checked: boolean) => {
    setSelectedPermissions((prev) =>
      checked
        ? [...prev, permissionUuid]
        : prev.filter((id) => id !== permissionUuid)
    );
  };

  const isCreate = !role?.uuid;

  return (
    <Form action={formAction} noValidate className="space-y-6">
      {/* If editing, include uuid for update actions */}
      {role?.uuid ? (
        <input type="hidden" name="uuid" value={role.uuid} />
      ) : null}
      <ErrorBanner formError={formError} />
      <Card>
        <CardHeader>
          <CardTitle>Role Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Role Name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="Enter role name (e.g., Admin, Editor, Viewer)"
              defaultValue={role?.name}
              className={fe.name ? "border-destructive" : ""}
              required
              autoFocus
              aria-invalid={!!fe.name?.length}
              aria-describedby={fe.name?.length ? "name-error" : undefined}
            />
            <FirstError id="name-error" errors={fe.name} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Permissions</CardTitle>
          <p className="text-sm text-muted-foreground">
            Select the permissions that should be assigned to this role
          </p>
        </CardHeader>
        <CardContent>
          {permissions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No permissions available</p>
              <p className="text-sm text-muted-foreground mt-1">
                Contact your administrator to set up permissions
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4 mb-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {selectedPermissions.length} of {permissions?.length}{" "}
                    permissions selected
                  </span>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSelectedPermissions(permissions.map((p) => p.uuid))
                      }
                    >
                      Select All
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedPermissions([])}
                    >
                      Clear All
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {permissions.map((permission) => {
                    const isChecked = selectedPermissions.includes(
                      permission.uuid
                    );
                    return (
                      <div
                        key={permission.uuid}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={permission.uuid}
                          checked={isChecked}
                          onCheckedChange={(checked) =>
                            handlePermissionChange(permission.uuid, !!checked)
                          }
                        />
                        <Label
                          htmlFor={permission.uuid}
                          className="text-sm font-normal cursor-pointer"
                        >
                          {permission.name}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </div>
              <FirstError id="permissions-error" errors={fe.permissionUUIDs} />
            </>
          )}
        </CardContent>
      </Card>

      <div className="sr-only" aria-hidden>
        {selectedPermissions.map((uuid) => (
          <input key={uuid} type="hidden" name="permissionUUIDs" value={uuid} />
        ))}
      </div>

      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/settings/roles")}
        >
          Cancel
        </Button>
        <SubmitButton isCreate={isCreate} />
      </div>
    </Form>
  );
}
