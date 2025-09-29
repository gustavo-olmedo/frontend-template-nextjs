"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { FcGoogle } from "react-icons/fc";

export function GoogleButton({ redirectTo }: { redirectTo: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={() => signIn("google", { callbackUrl: redirectTo })}
    >
      <span className="mr-2">
        <FcGoogle />
      </span>
      Continue with Google
    </Button>
  );
}
