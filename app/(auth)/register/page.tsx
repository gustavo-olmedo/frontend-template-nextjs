"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { SignUpForm } from "@/components/signup-form";
import { SubmitButton } from "@/components/submit-button";

import { register, type RegisterActionState } from "../actions";

export default function Page() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);

  const [state, formAction] = useActionState<RegisterActionState, FormData>(
    register,
    {
      status: "idle",
    }
  );

  useEffect(() => {
    switch (state.status) {
      case "user_exists":
        toast.error("Account already exists");
        break;
      case "failed":
        toast.error("Failed to create account");
        break;
      case "invalid_data":
        toast.error(state.message || "Failed validating your submission!");
        break;
      case "success":
        toast.success("Account ready! Go ahead and sign in!");
        setIsSuccessful(true);
        router.push("/login");
        break;
    }
  }, [state.status, state.message, router]);

  const handleSubmit = (formData: FormData) => {
    setEmail((formData.get("email") as string) || "");
    formAction(formData);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Create an account</CardTitle>
        <CardDescription>Complete the form to get started.</CardDescription>
      </CardHeader>

      <CardContent>
        <SignUpForm action={handleSubmit} defaultEmail={email}>
          <SubmitButton isSuccessful={isSuccessful}>Sign Up</SubmitButton>
        </SignUpForm>
      </CardContent>

      <CardFooter className="justify-center">
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium hover:underline">
            Sign in
          </Link>
          .
        </p>
      </CardFooter>
    </Card>
  );
}
