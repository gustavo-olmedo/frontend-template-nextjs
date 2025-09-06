import Link from "next/link";

import { FlashToaster } from "@/components/ui/flash-taster";
import { UserForm } from "@/components/user-form";
import { peekFlash } from "@/lib/flash";

import { getRoles } from "../server-queries";
import { createUserAction } from "../server-actions";

export default async function CreateUserPage() {
  const roles = await getRoles();
  const flash = await peekFlash();

  return (
    <>
      <FlashToaster flash={flash} />
      <div className="mx-auto max-w-md p-6">
        <h3 className="mb-4 text-xl font-semibold">Create User</h3>
        <UserForm
          action={createUserAction}
          roles={roles}
          isCreate
          submitLabel="Create"
        >
          <Link
            href="/settings/users"
            className="mt-2 block text-center underline"
          >
            Cancel
          </Link>
        </UserForm>
      </div>
    </>
  );
}
