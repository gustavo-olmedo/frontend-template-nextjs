"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table";
import { User } from "@/types/user";
import { Button } from "@/components/ui/button";

import { GetUsersActionState, deleteUser, getUsers } from "./actions";
import { useRouter, useSearchParams } from "next/navigation";
import { RemoveDialog } from "@/components/remove-dialog";

export default function UsersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState("");
  const [state, formAction] = useActionState<GetUsersActionState, FormData>(
    getUsers,
    {
      status: "idle",
      data: [],
    }
  );

  const handleSearch = () => {
    const formData = new FormData();
    formData.append("search", searchValue);
    formAction(formData);
  };

  const handleCreateUser = () => {
    router.push("/settings/users/create");
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "firstName",
      header: (_) => <div className="text-left pl-4">First Name</div>,
    },
    {
      accessorKey: "lastName",
      header: (_) => <div className="text-left pl-4">Last Name</div>,
    },
    {
      accessorKey: "email",
      header: (_) => <div className="text-left pl-4">Email</div>,
    },
    {
      accessorKey: "role",
      header: (_) => <div className="text-left pl-4">Role</div>,
      cell: ({ row }) => {
        const roleName = row.original.role.name;
        return <span className="capitalize">{roleName}</span>;
      },
    },
    {
      id: "actions",
      enableHiding: false,
      header: (_) => (
        <div className="text-left max-w-10"></div> // wider
      ),
      cell: ({ row }) => {
        const user = row.original;

        return (
          <div className="flex justify-between items-center gap-2 max-w-10 md:max-w-4 lg:max-w-3 xl:max-w-1">
            <Button
              variant="ghost"
              size="icon"
              className="cursor-pointer"
              onClick={() => {
                router.push(`/settings/users/update?uuid=${user.uuid}`);
              }}
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
            <RemoveDialog
              title="Remove this user?"
              description={`This will permanently delete the user ${user.firstName} ${user.lastName} (${user.email}) and all associated data. This action cannot be undone.`}
              onConfirm={async () => {
                const result = await deleteUser(user.uuid);
                if (result.status === "success") {
                  toast.success(`User deleted successfully!`);
                  loadUsers();
                } else {
                  toast.error(
                    result.message ? result.message : `Error deleting user.`
                  );
                }
              }}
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

  const handlePageChange = (newPage: number) => {
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set("page", String(newPage));
    window.history.replaceState({}, "", newUrl.toString());

    const formData = new FormData();
    formData.set("page", String(newPage));
    startTransition(() => {
      formAction(formData);
    });
  };

  const loadUsers = () => {
    startTransition(() => {
      const newPage = searchParams.get("page");
      const formData = new FormData();
      if (newPage) {
        formData.set("page", newPage);
      }
      formAction(formData);
    });
  };

  // Render messages after creating users
  useEffect(() => {
    const saved = searchParams.get("saved");
    if (saved) {
      toast.success(
        `User ${saved === "1" ? "created" : "updated"} successfully!`
      );

      // Remove the query param from the URL without reloading
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete("saved");
      window.history.replaceState({}, "", newUrl.toString());
    }
  }, [searchParams]);

  // Handle fetching users notifications based on status
  useEffect(() => {
    if (state.status === "failed") {
      toast.error(state.message ?? "Error fetching users");
    }
    if (state.status === "invalid_data") {
      toast.error(state.message ?? "Invalid filter parameters");
    }
  }, [state.status]);

  // Auto fetch users when the page loads
  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="p-4 flex flex-col gap-4">
      {/* Header actions */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Users</h2>
        <Button onClick={handleCreateUser} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create User
        </Button>
      </div>

      {/* Table */}
      <DataTable<User, unknown>
        data={state.data ?? []}
        columns={columns}
        meta={state.meta ?? { page: 1, total: 0, lastPage: 1 }}
        onPageChange={handlePageChange}
        loading={state.status === "in_progress" || state.status === "idle"}
        // filterColumn="email"
      />
    </div>
  );
}
