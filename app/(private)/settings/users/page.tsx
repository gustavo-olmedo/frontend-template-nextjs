import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FlashToaster } from "@/components/ui/flash-taster";
import { peekFlash } from "@/lib/flash";

import { listUsers } from "./server-queries";
import { UsersTable } from "./users-table";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page ?? "1");
  const search = sp.search ?? "";
  const result = await listUsers({ search, page });
  const flash = await peekFlash();

  return (
    <>
      <FlashToaster flash={flash} />
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Users</h2>

          <Button asChild>
            <Link className="btn" href="/settings/users/create">
              <Plus className="h-4 w-4" />
              Create User
            </Link>
          </Button>
        </div>

        <UsersTable data={result?.data} meta={result?.meta} />
      </div>
    </>
  );
}
