import { UserForm } from "@/components/user-form";
import { notFound } from "next/navigation";
import Link from "next/link";
import { peekFlash } from "@/lib/flash";
import { FlashToaster } from "@/components/ui/flash-taster";
import { getRoles, getUserByUUID } from "../server-queries";
import { updateUserAction } from "../server-actions";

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
      <div className="mx-auto max-w-md p-6">
        <h3 className="mb-4 text-xl font-semibold">Update User</h3>
        <UserForm
          action={updateUserAction}
          roles={roles}
          user={user}
          isCreate={false}
          submitLabel="Update"
        >
          <input type="hidden" name="uuid" value={user.uuid} />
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
