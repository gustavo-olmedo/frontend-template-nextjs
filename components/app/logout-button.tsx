"use client";

import { useTransition } from "react";
import { LogOut, Loader2 } from "lucide-react";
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
      <div onClick={() => start(async () => logoutAction())}>{content}</div>
    );
  }

  return (
    <div
      className="flex w-full"
      onClick={() => start(async () => logoutAction())}
    >
      {content}
    </div>
  );
}
