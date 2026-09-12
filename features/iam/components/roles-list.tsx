"use client";

import { useOptimistic, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, Edit, Trash2, Users } from "lucide-react";

import { deleteRoleAction } from "@/features/iam/server/roles";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RemoveDialog } from "@/components/common/remove-dialog";
import { Role } from "@/types/role";

export function RolesList({
  roles = [],
  canEdit = false,
}: {
  roles?: Role[];
  canEdit?: boolean;
}) {
  const pathname = usePathname();
  const [optimistic, setOptimistic] = useOptimistic(
    roles,
    (state, id: string) => state.filter((r) => r.id !== id)
  );
  const [pending, start] = useTransition();

  if (pending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Loading roles...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (optimistic.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 gap-4">
            <Users className="w-12 h-12 text-muted-foreground" />
            <div className="text-center">
              <h3 className="text-lg font-semibold">No roles found</h3>
              <p className="text-muted-foreground">
                Get started by creating your first role.
              </p>
            </div>
            <Link href="/roles/create">
              <Button className="cursor-pointer">Create Role</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Roles ({optimistic.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Created</TableHead>
                  {canEdit && (
                    <TableHead className="text-right">Actions</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {optimistic.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell className="font-medium capitalize">
                      {role.name}
                    </TableCell>
                    <TableCell>
                      {role.permissions && role.permissions.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {role.permissions.slice(0, 3).map((permission) => (
                            <Badge
                              key={permission.id}
                              variant="secondary"
                              className="text-xs"
                            >
                              {permission.name}
                            </Badge>
                          ))}
                          {role.permissions.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{role.permissions.length - 3} more
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">
                          No permissions
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <span className="text-sm">Recently</span>
                    </TableCell>
                    {canEdit && <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/settings/roles/update?id=${role.id}`}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="cursor-pointer"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                        </Link>
                        <RemoveDialog
                          title="Delete Role"
                          description={`Are you sure you want to delete the role "${role.name}"?`}
                          onConfirm={() =>
                            start(async () => {
                              setOptimistic(role.id);
                              await deleteRoleAction(role.id, pathname);
                            })
                          }
                          trigger={
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-destructive hover:text-destructive cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Delete
                            </Button>
                          }
                          extraInfo={
                            <div className="py-4">
                              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                  <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                                  <div className="space-y-2">
                                    <p className="text-sm font-medium text-destructive">
                                      This action cannot be undone
                                    </p>
                                    <div className="text-sm text-muted-foreground space-y-1">
                                      <p>
                                        • The role will be permanently removed
                                        from the system
                                      </p>
                                      <p>
                                        • Users with this role may lose access
                                        to certain features
                                      </p>
                                      {role.permissions &&
                                        role.permissions.length > 0 && (
                                          <p>
                                            • All {role.permissions.length}{" "}
                                            permission(s) will be unassigned
                                          </p>
                                        )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          }
                        />
                      </div>
                    </TableCell>}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
