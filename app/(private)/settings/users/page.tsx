import Link from "next/link";
import { Plus } from "lucide-react";

import { peekFlash } from "@/lib/flash";
import { listUsers } from "@/features/users";
import { fetchCurrentUser } from "@/features/users/server/profile";
import { canEdit } from "@/features/iam/server/rbac";

import { Button } from "@/components/ui/button";
import { FlashToaster } from "@/components/ui/flash-taster";
import { UsersTable } from "@/features/users/components/users-table";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page ?? "1");
  const search = sp.search ?? "";
  const [result, currentUser, flash] = await Promise.all([
    listUsers({ search, page }),
    fetchCurrentUser(),
    peekFlash(),
  ]);
  const mayEdit = canEdit(currentUser, "users");

  return (
    <>
      <FlashToaster flash={flash} />
      <div className="bg-background">
        <div className="container mx-auto px-4 pb-4 flex flex-col">
          <div className="flex items-center justify-between pb-8">
            <div>
              <h1 className="text-3xl font-bold">User Management</h1>
              <p className="text-muted-foreground mt-2">
                List, create and update users
              </p>
            </div>
            {mayEdit && (
              <Button asChild>
                <Link className="btn" href="/settings/users/create">
                  <Plus className="h-4 w-4" />
                  Create User
                </Link>
              </Button>
            )}
          </div>

          <UsersTable data={result.data} meta={result.meta} canEdit={mayEdit} />
        </div>
      </div>
    </>
  );
}
