import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { CreateRoleForm } from "@/components/create-role-form";
import { getPermissions } from "../server-queries";

export default async function CreateRolePage() {
  const permissions = await getPermissions();
  return (
    <div className="min-h-screen bg-background">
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

        <CreateRoleForm permissions={permissions} />
      </div>
    </div>
  );
}
