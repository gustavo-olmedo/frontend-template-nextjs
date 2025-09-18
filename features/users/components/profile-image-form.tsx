"use client";

import Form from "next/form";
import { useActionState } from "react";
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
  const formError = state.ok ? "" : state.message;

  return (
    <Form
      action={formAction}
      noValidate
      formEncType="multipart/form-data"
      className="mx-auto w-full max-w-2xl px-2 sm:px-4 md:px-6"
    >
      <ErrorBanner formError={formError} />

      <PendingFieldset>
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={currentUrl || "/placeholder.svg"} alt="Profile" />
            <AvatarFallback>
              <User className="h-8 w-8" />
            </AvatarFallback>
          </Avatar>

          <div>
            <Label htmlFor="avatar" className="cursor-pointer">
              <span className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary/80 px-4 py-2 rounded-md transition-colors">
                <Upload className="h-4 w-4" />
                Upload Image
              </span>
            </Label>
            <Input
              id="avatar"
              name="avatar"
              type="file"
              accept="image/*"
              className="hidden"
            />
            <p className="text-sm text-muted-foreground mt-1">
              JPG, PNG or GIF. Max size 5MB.
            </p>
          </div>
        </div>

        <div className="mt-6 md:mt-8 flex justify-end">
          <SubmitButton label="Update Photo" />
        </div>
      </PendingFieldset>
    </Form>
  );
}
