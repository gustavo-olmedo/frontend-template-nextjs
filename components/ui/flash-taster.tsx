"use client";
import { useEffect } from "react";
import { toast } from "sonner";
import type { Flash } from "@/lib/flash";

export function FlashToaster({ flash }: { flash?: Flash }) {
  useEffect(() => {
    if (!flash) return;
    if (flash.type === "success") toast.success(flash.message);
    else if (flash.type === "error") toast.error(flash.message);
    else toast(flash.message);
  }, [flash]);

  return null;
}
