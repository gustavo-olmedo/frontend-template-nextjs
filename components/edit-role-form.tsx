"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Save, Loader2, AlertCircle } from "lucide-react";
import { type Permission, type Role, roleApi, permissionApi } from "@/lib/api";
// import { useToast } from "@/hooks/use-toast"

interface EditRoleFormProps {
  roleUuid: string;
}

export function EditRoleForm({ roleUuid }: EditRoleFormProps) {
  const [role, setRole] = useState<Role | null>(null);
  const [roleName, setRoleName] = useState("");
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [permissionsLoading, setPermissionsLoading] = useState(true);
  const [errors, setErrors] = useState<{ name?: string }>({});
  const [notFound, setNotFound] = useState(false);

  const router = useRouter();
  // const { toast } = useToast()

  useEffect(() => {
    Promise.all([fetchRole(), fetchPermissions()]);
  }, [roleUuid]);

  const fetchRole = async () => {
    try {
      setInitialLoading(true);
      setNotFound(false);
      const data = await roleApi.getRole(roleUuid);
      setRole(data);
      setRoleName(data.name);
      setSelectedPermissions(data.permissions?.map((p) => p.uuid) || []);
    } catch (err) {
      setNotFound(true);
      // toast({
      //   title: "Error",
      //   description: "Role not found or failed to fetch role data.",
      //   variant: "destructive",
      // })
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      setPermissionsLoading(true);
      const data = await permissionApi.getPermissions();
      setPermissions(data);
    } catch (err) {
      // toast({
      //   title: "Error",
      //   description: "Failed to fetch permissions. Please try again.",
      //   variant: "destructive",
      // })
    } finally {
      setPermissionsLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: { name?: string } = {};

    if (!roleName.trim()) {
      newErrors.name = "Role name is required";
    } else if (roleName.trim().length < 2) {
      newErrors.name = "Role name must be at least 2 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePermissionChange = (permissionUuid: string, checked: boolean) => {
    if (checked) {
      setSelectedPermissions([...selectedPermissions, permissionUuid]);
    } else {
      setSelectedPermissions(
        selectedPermissions.filter((uuid) => uuid !== permissionUuid)
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      await roleApi.updateRole(roleUuid, {
        name: roleName.trim(),
        permissions: selectedPermissions,
      });

      // toast({
      //   title: "Success",
      //   description: `Role "${roleName}" has been updated successfully.`,
      // })

      router.push("/roles");
    } catch (err) {
      // toast({
      //   title: "Error",
      //   description: "Failed to update role. Please try again.",
      //   variant: "destructive",
      // })
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading Role</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="ml-2 text-muted-foreground">
              Loading role data...
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (notFound) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-destructive" />
            Role Not Found
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              The role you're looking for doesn't exist or has been deleted.
            </p>
            <Button onClick={() => router.push("/roles")}>Back to Roles</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Role Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="roleName">Role Name</Label>
            <Input
              id="roleName"
              type="text"
              placeholder="Enter role name (e.g., Admin, Editor, Viewer)"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              className={errors.name ? "border-destructive" : ""}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name}</p>
            )}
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
          {permissionsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="ml-2 text-muted-foreground">
                Loading permissions...
              </span>
            </div>
          ) : permissions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No permissions available</p>
              <p className="text-sm text-muted-foreground mt-1">
                Contact your administrator to set up permissions
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {selectedPermissions.length} of {permissions.length}{" "}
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
                {permissions.map((permission) => (
                  <div
                    key={permission.uuid}
                    className="flex items-center space-x-2"
                  >
                    <Checkbox
                      id={permission.uuid}
                      checked={selectedPermissions.includes(permission.uuid)}
                      onCheckedChange={(checked) =>
                        handlePermissionChange(
                          permission.uuid,
                          checked as boolean
                        )
                      }
                    />
                    <Label
                      htmlFor={permission.uuid}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {permission.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/settings/roles")}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading || permissionsLoading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Updating...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Update Role
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
