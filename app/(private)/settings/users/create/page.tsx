import Link from "next/link";

import { FlashToaster } from "@/components/ui/flash-taster";
import { UserForm } from "@/components/user-form";
import { peekFlash } from "@/lib/flash";

import { getRoles } from "../server-queries";
import { createUserAction } from "../server-actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function CreateUserPage() {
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
            <UserForm
              action={createUserAction}
              roles={roles}
              isCreate
              submitLabel="Create"
            >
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
