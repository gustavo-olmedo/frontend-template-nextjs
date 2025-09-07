import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { CreateRoleForm } from "@/components/create-role-form";

export default function CreateRolePage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/settings/roles">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Roles
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Create Role</h1>
            <p className="text-muted-foreground mt-2">
              Create a new role and assign permissions
            </p>
          </div>
        </div>

        <CreateRoleForm />
      </div>
    </div>
  );
}
