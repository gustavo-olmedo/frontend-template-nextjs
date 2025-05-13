"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import { SubmitButton } from "@/components/submit-button";
import { UserForm } from "@/components/user-form";
import Link from "next/link";
import { create, CreateUserActionState, getRoles } from "../actions";
import { Role } from "@/types/role";

export default function Page() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [roles, setRoles] = useState<Role[]>();
  const [state, formAction] = useActionState<CreateUserActionState, FormData>(
    create,
    {
      status: "idle",
    }
  );

  const handleSubmit = (formData: FormData) => {
    setEmail(formData.get("email") as string);
    formAction(formData);
  };

  useEffect(() => {
    if (state.status === "failed") {
      toast.error("Invalid credentials!");
    } else if (state.status === "invalid_data") {
      toast.error("Failed validating your submission!");
    } else if (state.status === "success") {
      setIsSuccessful(true);
      const redirectPath = "/settings/users?saved=1";
      router.push(redirectPath);
    }
  }, [state.status, router]);

  useEffect(() => {
    const loadRoles = async () => {
      const result = await getRoles();
      setRoles(result.data);
    };

    loadRoles();
  }, []);

  return (
    <div className="flex items-start pt-12 md:pt-0 md:items-center justify-center bg-background">
      <div className="w-full max-w-md overflow-hidden rounded-2xl flex flex-col gap-12">
        <div className="flex flex-col items-center justify-center gap-2 px-4 text-center sm:px-16">
          <h3 className="text-xl font-semibold dark:text-zinc-50">
            Create User
          </h3>
        </div>
        <UserForm action={handleSubmit} defaultEmail={email} roles={roles}>
          <SubmitButton isSuccessful={isSuccessful}>Create</SubmitButton>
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
