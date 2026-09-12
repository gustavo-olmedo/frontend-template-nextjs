import Link from "next/link";
import { Plus } from "lucide-react";

import { getRoles } from "@/features/iam";
import { peekFlash } from "@/lib/flash";
import { fetchCurrentUser } from "@/features/users/server/profile";
import { canEdit } from "@/features/iam/server/rbac";

import { Button } from "@/components/ui/button";
import { FlashToaster } from "@/components/ui/flash-taster";
import { RolesList } from "@/features/iam/components/roles-list";

export default async function RolesPage() {
  const [roles, currentUser, flash] = await Promise.all([
    getRoles(),
    fetchCurrentUser(),
    peekFlash(),
  ]);
  const mayEdit = canEdit(currentUser, "roles");
  return (
    <>
      <FlashToaster flash={flash} />
      <div className="bg-background">
        <div className="container mx-auto px-4 flex flex-col gap-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold">Role Management</h1>
              <p className="text-muted-foreground mt-2">
                Manage roles and their permissions
              </p>
            </div>
            {mayEdit && (
              <Link href="/settings/roles/create">
                <Button className="cursor-pointer">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Role
                </Button>
              </Link>
            )}
          </div>

          <RolesList roles={roles} canEdit={mayEdit} />
        </div>
      </div>
    </>
  );
}
