import { notFound, redirect } from "next/navigation";

import { peekFlash } from "@/lib/flash";
import { getRoles } from "@/features/iam";
import { getUserById, updateUserAction } from "@/features/users";
import { fetchCurrentUser } from "@/features/users/server/profile";
import { canEdit } from "@/features/iam/server/rbac";

import { UserForm } from "@/features/users/components/user-form";
import { FlashToaster } from "@/components/ui/flash-taster";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function UpdateUserPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  if (!id) notFound();
  const currentUser = await fetchCurrentUser();
  if (!canEdit(currentUser, "users")) redirect("/home?error=forbidden");

  const [roles, user] = await Promise.all([getRoles(), getUserById(id)]);
  const flash = await peekFlash();

  return (
    <>
      <FlashToaster flash={flash} />

      <div className="container mx-auto w-full max-w-2xl p-4 md:p-8">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Update User</CardTitle>
            <CardDescription>Edit details and permissions.</CardDescription>
          </CardHeader>

          <CardContent>
            <UserForm
              action={updateUserAction}
              roles={roles}
              user={user}
              isCreate={false}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
