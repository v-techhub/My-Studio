"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Settings,
  Sparkles,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { signOutAction } from "@/features/auth/actions";
import { resolveAccent } from "@/lib/accent";
import type { SidebarProjectLink } from "@/lib/dal/dashboard";
import { cn } from "@/lib/utils";

const workspaceNav = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Projects", href: "/projects", icon: FolderKanban },
];

const studioNav = [
  { label: "Studio Setup", href: "/onboarding", icon: Sparkles },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function AppSidebar({
  studioName,
  discipline,
  accentColor,
  userName,
  userEmail,
  userInitials,
  avatarUrl,
  activeProjects = [],
  isClientOnly = false,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  studioName: string;
  discipline?: string | null;
  accentColor?: string | null;
  userName: string;
  userEmail: string;
  userInitials: string;
  avatarUrl?: string | null;
  activeProjects?: SidebarProjectLink[];
  isClientOnly?: boolean;
}) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const palette = resolveAccent(accentColor);

  const primaryNav = isClientOnly
    ? workspaceNav.filter((item) => item.href === "/projects")
    : workspaceNav;

  return (
    <Sidebar variant="inset" collapsible="icon" {...props}>
      {/* Studio Brand Header */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip={studioName}>
              <Link href={isClientOnly ? "/projects" : "/dashboard"}>
                <div
                  className={cn(
                    "flex aspect-square size-8 items-center justify-center rounded-lg text-xs font-bold shadow-xs",
                    palette.bg
                  )}
                >
                  {studioName.charAt(0).toUpperCase()}
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold tracking-tight">
                    {studioName}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {isClientOnly
                      ? "Client Workspace"
                      : discipline || "Freelancer Studio"}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Main Navigation Groups */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            {isClientOnly ? "Portal" : "Workspace"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {primaryNav.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.label}
                    >
                      <Link href={item.href}>
                        <item.icon
                          className={cn(isActive ? palette.text : "")}
                        />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {activeProjects.length > 0 && (
          <SidebarGroup className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>Active Projects</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {activeProjects.map((proj) => {
                  const href = `/projects/${proj.id}`;
                  const isActive = pathname.startsWith(href);
                  return (
                    <SidebarMenuItem key={proj.id}>
                      <SidebarMenuButton asChild isActive={isActive}>
                        <Link href={href}>
                          <span
                            className={cn(
                              "h-2 w-2 shrink-0 rounded-full",
                              proj.status === "on_hold"
                                ? "bg-amber-500"
                                : palette.dot
                            )}
                          />
                          <span className="truncate">{proj.name}</span>
                        </Link>
                      </SidebarMenuButton>
                      {proj.unreadCount > 0 && (
                        <SidebarMenuBadge
                          className={cn("font-mono text-[10px]", palette.text)}
                        >
                          {proj.unreadCount}
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {!isClientOnly && (
          <SidebarGroup>
            <SidebarGroupLabel>Studio</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {studioNav.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.label}
                      >
                        <Link href={item.href}>
                          <item.icon
                            className={cn(isActive ? palette.text : "")}
                          />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      {/* Footer: Theme Toggle, User Avatar, Sign Out */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Toggle theme"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
              className="cursor-pointer"
            >
              <Sun className="hidden dark:block" />
              <Moon className="block dark:hidden" />
              <span>Toggle Theme</span>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarSeparator className="my-1" />

          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip={userEmail} asChild>
              <Link href={isClientOnly ? "/projects" : "/settings"}>
                <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background text-xs font-semibold">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={userName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userInitials
                  )}
                </span>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{userName}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {userEmail}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <form action={signOutAction} className="w-full">
              <SidebarMenuButton
                type="submit"
                tooltip="Sign out"
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <LogOut />
                <span>Sign out</span>
              </SidebarMenuButton>
            </form>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
