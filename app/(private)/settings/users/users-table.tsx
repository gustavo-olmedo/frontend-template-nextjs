"use client";

import { useOptimistic, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Trash2 } from "lucide-react";

import { DataTable } from "@/components/data-table";
import { RemoveDialog } from "@/components/remove-dialog";
import { Button } from "@/components/ui/button";

import { User } from "@/features/users/types/user";
import { deleteUserAction } from "@/features/users";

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
      header: () => <div className="ml-auto w-28 sm:w-36 md:w-44 lg:w-52" />,
      cell: ({ row }) => {
        const user = row.original as User;
        return (
          <div className="flex items-center justify-end gap-2 ml-auto  w-28 sm:w-36 md:w-44 lg:w-52 shrink-0 whitespace-nowrap">
            <Button
              className="flex items-center gap-1 cursor-pointer"
              variant="outline"
              size="sm"
              onClick={() =>
                router.push(`/settings/users/update?uuid=${user.uuid}`)
              }
            >
              <Edit className="w-4 h-4" />
              <span className="hidden sm:inline">Edit</span>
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
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:text-destructive cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Delete</span>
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
