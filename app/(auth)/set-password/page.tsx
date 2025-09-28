import { peekFlash } from "@/lib/flash";
import { FlashToaster } from "@/components/ui/flash-taster";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { SetPasswordForm } from "@/features/iam/components/set-password-form";

export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; type?: "invite" | "reset" }>;
}) {
  const sp = await searchParams;
  const token = sp.token ?? "";
  const type = sp.type === "reset" ? "reset" : "invite";
  const flash = await peekFlash();

  return (
    <>
      <FlashToaster flash={flash} />
      <div className="container mx-auto w-full max-w-md p-4 md:p-8">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-xl">Set a new password</CardTitle>
            <CardDescription>
              {token
                ? "Choose a strong password to secure your account."
                : 'Open this page from your email link. Or go to "Forgot your password?"'}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <SetPasswordForm token={token} type={type} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
