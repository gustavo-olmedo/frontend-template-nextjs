import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { RolesList } from "@/components/roles-list";

export default function RolesPage() {
  return (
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
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Role
            </Button>
          </Link>
        </div>

        <RolesList />
      </div>
    </div>
  );
}
