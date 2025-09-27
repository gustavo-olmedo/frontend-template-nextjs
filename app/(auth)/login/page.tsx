import Link from "next/link";

import { peekFlash } from "@/lib/flash";
import { loginAction } from "@/features/iam/server/auth";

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

type AuthFormState =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: Record<string, string[]> };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const sp = await searchParams;
  const redirectTo = sp.redirect ?? "/home";
  const flash = await peekFlash();

  const action = async (prev: AuthFormState, fd: FormData) => {
    "use server";
    return loginAction(prev, fd, redirectTo);
  };

  return (
    <>
      <FlashToaster flash={flash} />

      <div className="container mx-auto w-full max-w-md p-4 md:p-8">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-xl">Sign in</CardTitle>
            <CardDescription>Use your email and password.</CardDescription>
          </CardHeader>

          <CardContent>
            <AuthForm mode="login" action={action} submitLabel="Sign in" />
          </CardContent>

          <CardFooter className="px-6 pb-6">
            <div className="w-full flex flex-col items-center gap-1 text-sm">
              <Button asChild variant="link" className="px-0 text-sm">
                <Link href="/forgot-password">Forgot your password?</Link>
              </Button>

              <p className="text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Button asChild variant="link" className="px-0 text-sm">
                  <Link href="/register">Sign up</Link>
                </Button>
              </p>
            </div>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}
