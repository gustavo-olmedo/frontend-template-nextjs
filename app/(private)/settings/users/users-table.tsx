"use client";

import { useOptimistic, useTransition } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { DataTable } from "@/components/data-table";
import { RemoveDialog } from "@/components/remove-dialog";
import { Button } from "@/components/ui/button";

import { User } from "@/types/user";
import { deleteUserAction } from "./server-actions";

type Meta = { total: number; page: number; lastPage: number };

export function UsersTable({ data, meta }: { data: User[]; meta: Meta }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [optimistic, setOptimistic] = useOptimistic(
    data,
    (state, uuid: string) => state.filter((u) => u.uuid !== uuid)
  );
  const [pending, start] = useTransition();

  const onPageChange = (newPage: number) => {
    const next = new URLSearchParams(sp);
    next.set("page", String(newPage));
    router.push(`${pathname}?${next.toString()}`);
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "firstName",
      header: () => <div className="text-left pl-4">First Name</div>,
    },
    {
      accessorKey: "lastName",
      header: () => <div className="text-left pl-4">Last Name</div>,
    },
    { accessorKey: "email", header: () => <div className="pl-4">Email</div> },
    {
      accessorKey: "role",
      header: () => <div className="text-left pl-4">Role</div>,
      cell: ({ row }) => (
        <span className="capitalize">{row.original.role.name}</span>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-left max-w-10" />,
      cell: ({ row }) => {
        const user = row.original as User;
        return (
          <div className="flex justify-between items-center gap-2 max-w-10 md:max-w-4 lg:max-w-3 xl:max-w-1">
            <Button
              className="flex gap-1 cursor-pointer"
              variant="ghost"
              size="icon"
              onClick={() =>
                router.push(`/settings/users/update?uuid=${user.uuid}`)
              }
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
            <RemoveDialog
              title="Remove this user?"
              description={`This will permanently delete ${user.email}.`}
              onConfirm={() =>
                start(async () => {
                  setOptimistic(user.uuid);
                  await deleteUserAction(
                    user.uuid,
                    `${pathname}?${sp.toString()}`
                  );
                })
              }
              trigger={
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-600 hover:text-red-800 cursor-pointer"
                >
                  <Trash className="h-4 w-4" />
                  <span className="sr-only">Delete</span>
                </Button>
              }
            />
          </div>
        );
      },
    },
  ];

  return (
    <DataTable<User, unknown>
      data={optimistic}
      columns={columns}
      meta={meta}
      loading={pending}
      onPageChange={onPageChange}
    />
  );
}
