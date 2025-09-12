import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { getRoles } from "./server-queries";
import { peekFlash } from "@/lib/flash";
import { FlashToaster } from "@/components/ui/flash-taster";
import { RolesList } from "./roles-list";

export default async function RolesPage() {
  const roles = await getRoles();
  const flash = await peekFlash();
  return (
    <>
      <FlashToaster flash={flash} />
      <div className="min-h-screen bg-background">
        <div className="container mx-auto py-8 p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold">Role Management</h1>
              <p className="text-muted-foreground mt-2">
                Manage roles and their permissions
              </p>
            </div>
            <Link href="/settings/roles/create">
              <Button className="cursor-pointer">
                <Plus className="w-4 h-4 mr-2" />
                Create Role
              </Button>
            </Link>
          </div>

          <RolesList roles={roles} />
        </div>
      </div>
    </>
  );
}
