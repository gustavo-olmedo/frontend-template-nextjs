import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { createRoleAction, getPermissions } from "@/features/iam";
import { peekFlash } from "@/lib/flash";

import { Button } from "@/components/ui/button";
import { FlashToaster } from "@/components/ui/flash-taster";
import { RoleForm } from "@/features/iam/components/role-form";

export default async function CreateRolePage() {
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
