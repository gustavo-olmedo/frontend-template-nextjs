import Link from "next/link";

import { registerAction } from "@/features/iam/server/auth";
import { peekFlash } from "@/lib/flash";

import { AuthForm } from "@/features/iam/components/auth-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { FlashToaster } from "@/components/ui/flash-taster";

export default async function RegisterPage() {
  const flash = await peekFlash();

  return (
    <>
      <FlashToaster flash={flash} />

      <div className="container mx-auto w-full max-w-md p-4 md:p-8">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-xl">Create an account</CardTitle>
            <CardDescription>Complete the form to get started.</CardDescription>
          </CardHeader>

          <CardContent>
            <AuthForm
              mode="register"
              action={registerAction}
              submitLabel="Sign up"
              className="w-full max-w-none md:max-w-none lg:max-w-none px-0 sm:px-0 md:px-0 lg:px-0"
            />
          </CardContent>

          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Button asChild variant="link" className="px-0">
                <Link href="/login">Sign in</Link>
              </Button>
            </p>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}
