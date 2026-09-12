import React from "react";

import { FlashToaster } from "@/components/ui/flash-taster";
import { peekFlash } from "@/lib/flash";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const flash =
    error === "forbidden"
      ? {
          id: "forbidden",
          type: "error" as const,
          message: "You do not have permission to access that page.",
        }
      : await peekFlash();

  return (
    <>
      <FlashToaster flash={flash} />
      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div className="grid auto-rows-min gap-4 md:grid-cols-3">
          <div className="bg-muted/50 aspect-video rounded-xl" />
          <div className="bg-muted/50 aspect-video rounded-xl" />
          <div className="bg-muted/50 aspect-video rounded-xl" />
        </div>
        <div className="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" />
      </div>
    </>
  );
}
