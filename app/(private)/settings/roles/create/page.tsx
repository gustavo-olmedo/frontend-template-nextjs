import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { createRoleAction, getPermissions } from "@/features/iam";
import { fetchCurrentUser } from "@/features/users/server/profile";
import { canEdit } from "@/features/iam/server/rbac";
import { peekFlash } from "@/lib/flash";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { FlashToaster } from "@/components/ui/flash-taster";
import { RoleForm } from "@/features/iam/components/role-form";

export default async function CreateRolePage() {
  const currentUser = await fetchCurrentUser();
  if (!canEdit(currentUser, "roles")) redirect("/home?error=forbidden");

  const [permissions, flash] = await Promise.all([
    getPermissions(),
    peekFlash(),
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
            <h1 className="text-3xl font-bold">Create Role</h1>
            <p className="text-muted-foreground mt-2">
              Create a new role and assign permissions
            </p>
          </div>
        </div>

        <RoleForm
          action={createRoleAction}
          permissions={permissions}
          // submitLabel="Create"
        />
      </div>
    </div>
  );
}
