import { peekFlash } from "@/lib/flash";
import { getRoles } from "@/features/iam";
import { createUserAction } from "@/features/users";
import { fetchCurrentUser } from "@/features/users/server/profile";
import { canEdit } from "@/features/iam/server/rbac";
import { redirect } from "next/navigation";

import { FlashToaster } from "@/components/ui/flash-taster";
import { UserForm } from "@/features/users/components/user-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function CreateUserPage() {
  const currentUser = await fetchCurrentUser();
  if (!canEdit(currentUser, "users")) redirect("/home?error=forbidden");

  const roles = await getRoles();
  const flash = await peekFlash();

  return (
    <>
      <FlashToaster flash={flash} />

      <div className="container mx-auto w-full max-w-2xl p-4 md:p-8">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Create User</CardTitle>
            <CardDescription>Add a teammate or admin.</CardDescription>
          </CardHeader>

          <CardContent>
            <UserForm action={createUserAction} roles={roles} isCreate />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
