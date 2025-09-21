"use client";

import Form from "next/form";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ErrorBanner } from "@/components/forms/error-banner";
import { PendingFieldset } from "@/components/forms/pending-fieldset";
import { SubmitButton } from "@/components/forms/submit-button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { User, Upload } from "lucide-react";

export type AvatarFieldErrors = Partial<{
  avatar: string[];
}>;

export type AvatarFormState =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: AvatarFieldErrors };

export type AvatarAction = (
  prev: AvatarFormState,
  formData: FormData
) => Promise<AvatarFormState>;

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

export function ProfileImageForm({
  action,
  currentUrl,
}: {
  action: AvatarAction;
  currentUrl?: string;
}) {
  const [state, formAction] = useActionState<AvatarFormState, FormData>(
    action,
    { ok: true }
  );

  const [previewUrl, setPreviewUrl] = useState<string | null>(
    currentUrl ?? null
  );
  const [localFieldError, setLocalFieldError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Clean up object URLs to avoid leaks
  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // If the server renders a new currentUrl (e.g., after redirect),
  // we reset the preview to that.
  useEffect(() => {
    if (currentUrl) setPreviewUrl(currentUrl);
  }, [currentUrl]);

  const serverFieldError = state.ok
    ? null
    : state.fieldErrors?.avatar?.[0] ?? null;
  const formError = state.ok ? "" : state.message;
  const effectiveFieldError = localFieldError ?? serverFieldError;

  const onFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    setLocalFieldError(null);

    const file = e.target.files?.[0] ?? null;
    if (!file) {
      // user canceled selection
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setLocalFieldError("Unsupported file type. Use JPG, PNG, GIF, or WEBP.");
      // keep previous preview
      return;
    }

    if (file.size > MAX_BYTES) {
      setLocalFieldError("Max 5MB.");
      return;
    }

    // Build a local preview URL
    const url = URL.createObjectURL(file);
    // Revoke previous blob URL if any
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(url);
  };

  const fileInfo = useMemo(() => {
    const f = inputRef.current?.files?.[0];
    if (!f) return null;
    const kb = Math.round(f.size / 1024);
    return `${f.name} • ${kb.toLocaleString()} KB`;
  }, [previewUrl]); // recompute when a new file is chosen

  return (
    <form
      action={formAction}
      noValidate
      encType="multipart/form-data"
      className="mx-auto w-full max-w-2xl px-2 sm:px-4 md:px-6"
    >
      <ErrorBanner formError={formError} />

      <PendingFieldset>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <Avatar className="h-20 w-20 shrink-0">
            <AvatarImage src={previewUrl || "/placeholder.svg"} alt="Profile" />
            <AvatarFallback>
              <User className="h-8 w-8" />
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <Label htmlFor="avatar" className="cursor-pointer">
              <span className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary/80 px-4 py-2 rounded-md transition-colors">
                <Upload className="h-4 w-4" />
                Upload Image
              </span>
            </Label>

            <Input
              ref={inputRef}
              id="avatar"
              name="avatar"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onFileChange}
              aria-invalid={!!effectiveFieldError}
              aria-describedby={
                effectiveFieldError ? "avatar-error" : undefined
              }
            />

            <p className="text-sm text-muted-foreground mt-1">
              JPG, PNG, GIF or WEBP. Max size 5MB.
            </p>

            {fileInfo && <p className="text-sm mt-1">{fileInfo}</p>}

            {effectiveFieldError && (
              <p id="avatar-error" className="text-sm text-destructive mt-1">
                {effectiveFieldError}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 md:mt-8 flex justify-end">
          <SubmitButton label="Update Photo" />
        </div>
      </PendingFieldset>
    </form>
  );
}
