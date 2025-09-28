import { peekFlash } from "@/lib/flash";
import { FlashToaster } from "@/components/ui/flash-taster";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { ForgotPasswordForm } from "@/features/iam/components/forgot-password-form";

export default async function ForgotPasswordPage() {
  const flash = await peekFlash();

  return (
    <>
      <FlashToaster flash={flash} />
      <div className="container mx-auto w-full max-w-md p-4 md:p-8">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-xl">Forgot your password?</CardTitle>
            <CardDescription>
              Enter your email and we’ll send you a link to set a new one.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ForgotPasswordForm />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
