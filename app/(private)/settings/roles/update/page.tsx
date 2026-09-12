import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import { peekFlash } from "@/lib/flash";
import {
  getPermissions,
  getRoleById,
  updateRoleAction,
} from "@/features/iam";

import { Button } from "@/components/ui/button";
import { FlashToaster } from "@/components/ui/flash-taster";
import { RoleForm } from "@/features/iam/components/role-form";
import { fetchCurrentUser } from "@/features/users/server/profile";
import { canEdit } from "@/features/iam/server/rbac";

export default async function UpdateRolePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  if (!id) notFound();
  const currentUser = await fetchCurrentUser();
  if (!canEdit(currentUser, "roles")) redirect("/home?error=forbidden");

  const [permissions, flash, role] = await Promise.all([
    getPermissions(),
    peekFlash(),
    getRoleById(id),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <FlashToaster flash={flash} />

      <div className="container mx-auto py-8 p-4 flex flex-col gap-4">
        <div className="flex items-center gap-4 mb-8">
          <Button
            asChild
            variant="outline"
            size="icon"
            className="rounded-full"
          >
            <Link href="/settings/roles" aria-label="Back to roles">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Update Role</h1>
            <p className="text-muted-foreground mt-2">
              Edit role and manage permissions
            </p>
          </div>
        </div>

        <RoleForm
          action={updateRoleAction}
          permissions={permissions}
          role={role}
        />
      </div>
    </div>
  );
}
