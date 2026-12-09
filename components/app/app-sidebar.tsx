"use client";

import * as React from "react";
import { GalleryVerticalEnd, Settings2 } from "lucide-react";

import { NavMain } from "@/components/app/nav-main";
import { NavUser } from "@/components/app/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useCurrentUser } from "@/features/iam/providers/current-user-provider";
import { canView, isAdmin } from "@/features/iam/server/rbac";

// This is sample data.
const data = {
  teams: [
    {
      name: "Acme Inc",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
  ],
  navMain: [
    {
      title: "Settings",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "Users",
          url: "/settings/users",
        },
        {
          title: "Roles",
          url: "/settings/roles",
        },
        {
          title: "Devices",
          url: "/settings/devices",
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useCurrentUser();
  const navItems = data.navMain
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (item.url === "/settings/users") return canView(user, "users");
        if (item.url === "/settings/roles") return canView(user, "roles");
        if (item.url === "/settings/devices") return isAdmin(user);
        return true;
      }),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
