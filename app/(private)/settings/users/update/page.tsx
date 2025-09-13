import { UserForm } from "@/components/user-form";
import { notFound } from "next/navigation";
import Link from "next/link";
import { peekFlash } from "@/lib/flash";
import { FlashToaster } from "@/components/ui/flash-taster";
import { getRoles, getUserByUUID } from "../server-queries";
import { updateUserAction } from "../server-actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function UpdateUserPage({
  searchParams,
}: {
  searchParams: { uuid?: string };
}) {
  const uuid = searchParams.uuid;
  if (!uuid) notFound();

  const [roles, user] = await Promise.all([getRoles(), getUserByUUID(uuid)]);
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
              submitLabel="Update"
            >
              <input type="hidden" name="uuid" value={user?.uuid} />
              <Button asChild variant="ghost" className="w-full md:w-auto">
                <Link href="/settings/users">Cancel</Link>
              </Button>
            </UserForm>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
