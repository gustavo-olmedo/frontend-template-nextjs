import { redirect } from "next/navigation";

import { AppSidebar } from "@/components/app/app-sidebar";
import { AppNavbar } from "@/components/app/app-navbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppBreadcrumb } from "@/components/app/app-breadcrumb";

import { fetchCurrentUser } from "@/features/users/server/profile";
import { CurrentUserProvider } from "@/features/iam/providers/current-user-provider";
import { Suspense } from "react";
import { DeviceHeartbeat } from "@/components/app/device-heartbeat";

export default async function PrivateLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await fetchCurrentUser();

  if (!user) redirect("/login");

  return (
    <CurrentUserProvider value={user}>
      <DeviceHeartbeat />
      <div className="relative flex min-h-screen">
        <AppNavbar user={user} />
        <SidebarProvider>
          <AppSidebar id="app-sidebar" className="mt-16" />
          <SidebarInset className="mt-16">
            <Suspense
              fallback={
                <div className="h-6 w-40 bg-muted rounded animate-pulse" />
              }
            >
              <AppBreadcrumb />
            </Suspense>
            {children}
          </SidebarInset>
        </SidebarProvider>
      </div>
    </CurrentUserProvider>
  );
}
