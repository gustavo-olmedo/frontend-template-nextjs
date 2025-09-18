import { Mail, Lock, User as UserIcon } from "lucide-react";

import { FlashToaster } from "@/components/ui/flash-taster";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProfileInfoForm } from "@/features/users/components/profile-info-form";
import { ProfilePasswordForm } from "@/features/users/components/profile-password-form";
import { ProfileImageForm } from "@/features/users/components/profile-image-form";

import { peekFlash } from "@/lib/flash";
import {
  getProfile,
  updateProfileInfoAction,
  updateProfilePasswordAction,
  updateProfileAvatarAction,
} from "@/features/users/server/profile";

export default async function ProfilePage() {
  const user = await getProfile();
  const flash = await peekFlash();

  return (
    <>
      <FlashToaster flash={flash} />

      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance">Profile</h1>
          <p className="text-muted-foreground mt-2">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="grid gap-6">
          {/* Profile Image */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="h-5 w-5" />
                Profile Image
              </CardTitle>
              <CardDescription>Update your profile picture</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileImageForm
                action={async (prev, fd) => {
                  "use server";
                  return updateProfileAvatarAction(prev, fd);
                }}
                currentUrl={
                  /* replace with user?.avatarUrl or similar */ undefined
                }
              />
            </CardContent>
          </Card>

          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Personal Information
              </CardTitle>
              <CardDescription>Update your personal details</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileInfoForm
                action={async (prev, fd) => {
                  "use server";
                  return updateProfileInfoAction(prev, fd);
                }}
                defaults={{
                  firstName: user?.firstName,
                  lastName: user?.lastName,
                  email: user?.email,
                }}
              />
            </CardContent>
          </Card>

          {/* Password */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Change Password
              </CardTitle>
              <CardDescription>Update your account password</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfilePasswordForm
                action={async (prev, fd) => {
                  "use server";
                  return updateProfilePasswordAction(prev, fd);
                }}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
