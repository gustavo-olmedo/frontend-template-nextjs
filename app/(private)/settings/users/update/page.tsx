"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import { SubmitButton } from "@/components/submit-button";
import { UserForm } from "@/components/user-form";
import Link from "next/link";
import {
  updateUserInfo,
  UpdateUserActionState,
  getRoles,
  getUserByUUID,
} from "../actions";
import { Role } from "@/types/role";
import { User } from "@/types/user";
import { Input } from "@/components/ui/input";

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [roles, setRoles] = useState<Role[]>();
  const [user, setUser] = useState<User>();
  const [state, formAction] = useActionState<UpdateUserActionState, FormData>(
    updateUserInfo,
    {
      status: "idle",
    }
  );

  const handleSubmit = (formData: FormData) => {
    formAction(formData);
  };

  useEffect(() => {
    if (state.status === "failed") {
      toast.error("Invalid credentials!");
    } else if (state.status === "invalid_data") {
      toast.error("Failed validating your submission!");
    } else if (state.status === "success") {
      setIsSuccessful(true);
      const redirectPath = "/settings/users?saved=2";
      router.push(redirectPath);
    }
  }, [state.status, router]);

  useEffect(() => {
    const loadData = async () => {
      const rolesRes = await getRoles();
      setRoles(rolesRes.data);

      const uuid = searchParams.get("uuid");
      if (uuid) {
        const userRes = await getUserByUUID(uuid);
        setUser(userRes.data);
      } else {
        toast.error(
          "Error getting user uuid, please return to the list of users and click edit again."
        );
      }
    };

    loadData();
  }, []);

  return (
    <div className="flex items-start pt-12 md:pt-0 md:items-center justify-center bg-background">
      <div className="w-full max-w-md overflow-hidden rounded-2xl flex flex-col gap-12">
        <div className="flex flex-col items-center justify-center gap-2 px-4 text-center sm:px-16">
          <h3 className="text-xl font-semibold dark:text-zinc-50">
            Update User
          </h3>
        </div>
        <UserForm
          action={handleSubmit}
          user={user}
          roles={roles}
          isCreate={false}
        >
          <Input
            id="uuid"
            name="uuid"
            className="hidden"
            defaultValue={user?.uuid}
          />
          <SubmitButton isSuccessful={isSuccessful}>Update</SubmitButton>
          <Link
            href="/settings/users"
            className="w-full text-center mb-2 font-semibold text-gray-800 hover:underline dark:text-zinc-200"
          >
            Cancel
          </Link>
        </UserForm>
      </div>
    </div>
  );
}
