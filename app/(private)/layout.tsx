import { AppSidebar } from "@/components/app/app-sidebar";
import { AppNavbar } from "@/components/app/app-navbar";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppBreadcrumb } from "@/components/app/app-breadcrumb";

export default function PrivateLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative flex min-h-screen">
      <AppNavbar />
      <SidebarProvider>
        <AppSidebar id="app-sidebar" className="mt-16" />
        <SidebarInset className="mt-16">
          <AppBreadcrumb />
          {children}
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
