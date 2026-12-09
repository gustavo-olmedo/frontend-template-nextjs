import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { FlashToaster } from "@/components/ui/flash-taster";
import { DevicesList } from "@/features/devices/components/devices-list";
import { listDevices } from "@/features/devices";
import { isAdmin } from "@/features/iam/server/rbac";
import { fetchCurrentUser } from "@/features/users/server/profile";
import { APP_INSTANCE_COOKIE_NAME } from "@/lib/auth-cookies";
import { peekFlash } from "@/lib/flash";

export default async function DevicesPage() {
  const currentUser = await fetchCurrentUser();
  if (!isAdmin(currentUser)) redirect("/home?error=forbidden");

  const [devices, flash, cookieStore] = await Promise.all([
    listDevices(),
    peekFlash(),
    cookies(),
  ]);

  return (
    <>
      <FlashToaster flash={flash} />
      <div className="bg-background">
        <div className="container mx-auto flex flex-col gap-4 px-4 pb-4">
          <div className="pb-8">
            <h1 className="text-3xl font-bold">Device Management</h1>
            <p className="mt-2 text-muted-foreground">
              Review and revoke devices registered to your administrator account
            </p>
          </div>

          <DevicesList
            devices={devices}
            currentAppInstanceId={
              cookieStore.get(APP_INSTANCE_COOKIE_NAME)?.value
            }
          />
        </div>
      </div>
    </>
  );
}
