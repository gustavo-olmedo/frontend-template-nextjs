"use client";

import { useTransition } from "react";
import { LogOut, Loader2 } from "lucide-react";
import { signOut } from "next-auth/react";
import { logoutAction } from "@/features/iam/server/auth";

type Props = {
  asLinkStyle?: boolean;
  fullWidth?: boolean;
  className?: string;
  label?: string;
};

export function LogoutButton({
  asLinkStyle = false,
  label = "Log out",
}: Props) {
  const [pending, start] = useTransition();
  const logout = () =>
    start(async () => {
      try {
        await signOut({ redirect: false });
      } finally {
        await logoutAction();
      }
    });

  const content = (
    <>
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4 mr-2" />
      )}
      {label}
    </>
  );

  if (asLinkStyle) {
    return (
      <div onClick={logout}>{content}</div>
    );
  }

  return (
    <div
      className="flex w-full"
      onClick={logout}
    >
      {content}
    </div>
  );
}
