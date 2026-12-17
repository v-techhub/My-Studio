"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BarChart3,
  Bell,
  ChevronDown,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Moon,
  Palette,
  PenSquare,
  Plug2,
  Plus,
  Settings,
  Sparkles,
  Sun,
  User2,
  Users,
  X,
  Zap,
  Compass,
} from "lucide-react";
import { AiLiquidOrb } from "@/components/ai/ai-liquid-orb";
import { UpgradeProModal } from "@/components/app/upgrade-pro-modal";
import { useWorkspaceTour } from "@/components/tour/workspace-tour";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { LoadingState } from "@/components/ui/thinking-orb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { UserAvatar } from "@/components/ui/user-avatar";
import { signOutAction } from "@/features/auth/actions";
import { resolveAccent } from "@/lib/accent";
import type { SidebarProjectLink } from "@/lib/dal/dashboard";
import { cn } from "@/lib/utils";

const workspaceNav = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "ShipDesk AI", href: "/ai", icon: Sparkles, badge: "Soon" },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Reports", href: "/reports", icon: BarChart3 },
];

const studioNav = [
  {
    label: "Connectors",
    href: "/settings?tab=connectors",
    matchPath: "/settings",
    matchTab: "connectors",
    icon: Plug2,
  },
  {
    label: "Studio Setup",
    href: "/onboarding",
    matchPath: "/onboarding",
    icon: Sparkles,
  },
  {
    label: "Settings",
    href: "/settings",
    matchPath: "/settings",
    icon: Settings,
  },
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
  const { startTour } = useWorkspaceTour();
  const [projectsOpen, setProjectsOpen] = React.useState(true);
  const [proModalOpen, setProModalOpen] = React.useState(false);
  const [proCardDismissed, setProCardDismissed] = React.useState(false);
  const [signOutOpen, setSignOutOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  const handleConfirmSignOut = () => {
    setSigningOut(true);
    React.startTransition(async () => {
      await signOutAction();
    });
  };

  React.useEffect(() => {
    try {
      if (window.localStorage.getItem("shipdesk:pro-card-dismissed") === "1") {
        setProCardDismissed(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const dismissProCard = () => {
    setProCardDismissed(true);
    try {
      window.localStorage.setItem("shipdesk:pro-card-dismissed", "1");
    } catch {
      // Ignore storage errors
    }
  };

  const starterLimit = 5;
  const usagePct = Math.min(100, Math.round((activeProjects.length / starterLimit) * 100));

  const primaryNav = isClientOnly
    ? workspaceNav.filter((item) => item.href === "/projects")
    : workspaceNav;

  return (
    <Sidebar variant="inset" collapsible="icon" {...props}>
      {/* Single-Row Linear / Vercel Workspace Header */}
      <SidebarHeader className="px-2.5 pt-2.5 pb-1">
        <div className="flex items-center justify-between gap-1 group-data-[collapsible=icon]:justify-center">
          <Link
            href={isClientOnly ? "/projects" : "/dashboard"}
            title={studioName}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1.5 transition-colors hover:bg-foreground/[0.05] group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:p-1"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/shipdesk-logo.svg"
              alt="ShipDesk"
              className="size-[22px] shrink-0 rounded-[6px] object-cover"
            />
            <span className="truncate text-[13px] font-semibold tracking-[-0.015em] text-foreground group-data-[collapsible=icon]:hidden">
              {studioName}
            </span>
          </Link>

          {!isClientOnly && (
            <Link
              href="/projects"
              title="New project"
              aria-label="New project"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground group-data-[collapsible=icon]:hidden"
            >
              <PenSquare className="size-3.5" strokeWidth={1.75} />
            </Link>
          )}
        </div>
      </SidebarHeader>

      {/* Main Navigation */}
      <SidebarContent className="px-2 py-1">
        {/* Primary Workspace Links */}
        <SidebarGroup data-tour-id="tour-sidebar-nav" className="p-0 py-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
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
                      className={cn(
                        "h-[30px] rounded-[6px] px-2 text-[13px] tracking-[-0.01em] transition-colors",
                        isActive
                          ? "bg-foreground/[0.075] font-medium text-foreground hover:bg-foreground/[0.09]"
                          : "font-normal text-muted-foreground hover:bg-foreground/[0.045] hover:text-foreground"
                      )}
                    >
                      <Link href={item.href}>
                        <item.icon
                          strokeWidth={isActive ? 2 : 1.75}
                          className={cn(
                            "size-[15px] shrink-0",
                            isActive
                              ? "text-foreground"
                              : "text-muted-foreground/80"
                          )}
                        />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                    {"badge" in item && item.badge && (
                      <SidebarMenuBadge className="rounded bg-blue-500/12 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-blue-600 dark:text-blue-400">
                        {item.badge}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Collapsible Active Projects Section (Linear-style) */}
        {activeProjects.length > 0 && (
          <SidebarGroup className="mt-3 p-0 py-1 group-data-[collapsible=icon]:hidden">
            <div className="group/section mb-1 flex items-center justify-between px-2">
              <button
                type="button"
                onClick={() => setProjectsOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground/80 transition-colors hover:text-foreground cursor-pointer"
              >
                <span>Projects</span>
                {projectsOpen ? (
                  <ChevronDown className="size-3 opacity-60 transition-transform" />
                ) : (
                  <ChevronRight className="size-3 opacity-60 transition-transform" />
                )}
              </button>

              {!isClientOnly && (
                <Link
                  href="/projects"
                  title="Create project"
                  aria-label="Create project"
                  className="inline-flex size-5 items-center justify-center rounded text-muted-foreground opacity-0 transition hover:bg-foreground/[0.06] hover:text-foreground group-hover/section:opacity-100 focus-visible:opacity-100"
                >
                  <Plus className="size-3" />
                </Link>
              )}
            </div>

            {projectsOpen && (
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  {activeProjects.map((proj) => {
                    const href = `/projects/${proj.id}`;
                    const isActive = pathname.startsWith(href);
                    const isOnHold = proj.status === "on_hold";
                    return (
                      <SidebarMenuItem key={proj.id}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          className={cn(
                            "h-[30px] rounded-[6px] px-2 text-[13px] tracking-[-0.01em] transition-colors",
                            isActive
                              ? "bg-foreground/[0.075] font-medium text-foreground hover:bg-foreground/[0.09]"
                              : "font-normal text-muted-foreground hover:bg-foreground/[0.045] hover:text-foreground"
                          )}
                        >
                          <Link href={href}>
                            <span
                              className={cn(
                                "ml-0.5 size-1.5 shrink-0 rounded-full",
                                isOnHold ? "bg-amber-500" : palette.dot
                              )}
                            />
                            <span className="truncate">{proj.name}</span>
                          </Link>
                        </SidebarMenuButton>
                        {proj.unreadCount > 0 && (
                          <SidebarMenuBadge className="font-mono text-[10.5px] font-medium tabular-nums text-muted-foreground">
                            {proj.unreadCount}
                          </SidebarMenuBadge>
                        )}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            )}
          </SidebarGroup>
        )}

        {/* Studio Section */}
        {!isClientOnly && (
          <SidebarGroup className="mt-3 p-0 py-1">
            <div className="mb-1 px-2 text-[11px] font-medium text-muted-foreground/80 group-data-[collapsible=icon]:hidden">
              Studio
            </div>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {studioNav.map((item) => {
                  const isActive =
                    !item.matchTab &&
                    (pathname === item.matchPath ||
                      pathname.startsWith(`${item.matchPath}/`));
                  return (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.label}
                        className={cn(
                          "h-[30px] rounded-[6px] px-2 text-[13px] tracking-[-0.01em] transition-colors",
                          isActive
                            ? "bg-foreground/[0.075] font-medium text-foreground hover:bg-foreground/[0.09]"
                            : "font-normal text-muted-foreground hover:bg-foreground/[0.045] hover:text-foreground"
                        )}
                      >
                        <Link href={item.href}>
                          <item.icon
                            strokeWidth={isActive ? 2 : 1.75}
                            className={cn(
                              "size-[15px] shrink-0",
                              isActive
                                ? "text-foreground"
                                : "text-muted-foreground/80"
                            )}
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

      {/* Upgrade to Pro Card (hidden for client-only or collapsed icon mode) */}
      {!isClientOnly && !proCardDismissed && (
        <div className="px-2.5 pb-2.5 group-data-[collapsible=icon]:hidden">
          <div className="group/pro relative overflow-hidden rounded-xl border border-border/80 bg-gradient-to-b from-card to-surface/70 p-3 shadow-2xs transition hover:border-foreground/20">
            {/* Ambient subtle top sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-blue-500/15 blur-2xl transition-opacity duration-300 group-hover/pro:opacity-100"
            />

            <button
              type="button"
              onClick={dismissProCard}
              aria-label="Dismiss upgrade card"
              title="Dismiss"
              className="absolute top-2 right-2 z-10 inline-flex h-5 w-5 items-center justify-center rounded-md text-muted-foreground/70 opacity-0 transition hover:bg-foreground/[0.06] hover:text-foreground group-hover/pro:opacity-100 cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>

            <div className="relative flex items-center gap-2.5">
              <AiLiquidOrb size={30} className="shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold tracking-[-0.01em] text-foreground">
                    ShipDesk Pro
                  </span>
                  <span className="rounded bg-blue-500/12 px-1 py-0.2 font-mono text-[9px] font-semibold uppercase text-blue-600 dark:text-blue-400">
                    Pro
                  </span>
                </div>
                <p className="mt-0.5 text-[10.5px] leading-snug text-muted-foreground">
                  Unlimited workspaces, AI &amp; custom portals.
                </p>
              </div>
            </div>

            {/* Starter Plan Usage Bar */}
            <div className="relative mt-2.5">
              <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                <span>Starter plan</span>
                <span className="font-mono font-medium text-foreground">
                  {activeProjects.length}/{starterLimit} projects
                </span>
              </div>
              <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted/90">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
                  style={{ width: `${Math.max(12, usagePct)}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setProModalOpen(true)}
              className="relative mt-3 inline-flex h-7.5 w-full items-center justify-center gap-1.5 rounded-lg bg-foreground px-3 text-[11.5px] font-medium text-background shadow-2xs transition hover:opacity-90 active:scale-[0.97] cursor-pointer"
            >
              <Zap className="h-3 w-3 fill-current" />
              <span>Upgrade to Pro</span>
            </button>
          </div>
        </div>
      )}

      {/* Whisper-Quiet Hairline Footer: User Popover + Inline Theme Icon */}
      <SidebarFooter data-tour-id="tour-user-menu" className="border-t border-sidebar-border px-2 py-2">
        <div className="flex items-center justify-between gap-1 group-data-[collapsible=icon]:justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                title={userEmail}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-foreground/[0.05] data-[state=open]:bg-foreground/[0.07] cursor-pointer group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:p-0.5"
              >
                <UserAvatar
                  name={userName || userInitials}
                  seed={userEmail || userName}
                  avatarUrl={avatarUrl}
                  size="sm"
                  shape="circle"
                />
                <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                  <div className="truncate text-[12.5px] font-medium leading-tight text-foreground">
                    {userName}
                  </div>
                  <div className="truncate text-[10.5px] leading-tight text-muted-foreground/80">
                    {discipline || userEmail}
                  </div>
                </div>
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              side="top"
              align="start"
              sideOffset={8}
              className="w-56 rounded-xl p-1.5 shadow-xl"
            >
              <DropdownMenuLabel className="flex items-center gap-2.5 px-2 py-2 font-normal">
                <UserAvatar
                  name={userName || userInitials}
                  seed={userEmail || userName}
                  avatarUrl={avatarUrl}
                  size="md"
                  shape="circle"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {userName}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {userEmail}
                  </p>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              {!isClientOnly && (
                <>
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      asChild
                      className="rounded-md text-xs cursor-pointer"
                    >
                      <Link href="/settings?tab=general">
                        <User2 className="size-3.5 text-muted-foreground" />
                        <span>Profile &amp; Studio</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      asChild
                      className="rounded-md text-xs cursor-pointer"
                    >
                      <Link href="/settings?tab=preferences">
                        <Palette className="size-3.5 text-muted-foreground" />
                        <span>Preferences</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      asChild
                      className="rounded-md text-xs cursor-pointer"
                    >
                      <Link href="/settings?tab=notifications">
                        <Bell className="size-3.5 text-muted-foreground" />
                        <span>Notifications</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      asChild
                      className="rounded-md text-xs cursor-pointer"
                    >
                      <Link href="/settings?tab=connectors">
                        <Plug2 className="size-3.5 text-muted-foreground" />
                        <span>Connectors</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setProModalOpen(true)}
                      className="rounded-md text-xs font-medium text-blue-600 focus:text-blue-600 dark:text-blue-400 dark:focus:text-blue-400 cursor-pointer"
                    >
                      <Zap className="size-3.5" />
                      <span>Upgrade to Pro</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                </>
              )}

              <DropdownMenuItem
                onClick={() => startTour()}
                className="rounded-md text-xs cursor-pointer"
              >
                <Compass className="size-3.5 text-muted-foreground" />
                <span>Replay product tour</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
                className="rounded-md text-xs cursor-pointer"
              >
                <Sun className="hidden size-3.5 text-muted-foreground dark:block" />
                <Moon className="block size-3.5 text-muted-foreground dark:hidden" />
                <span>
                  Switch to {resolvedTheme === "dark" ? "light" : "dark"} mode
                </span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onSelect={() => setSignOutOpen(true)}
                className="rounded-md text-xs text-red-500 focus:bg-red-500/10 focus:text-red-500 cursor-pointer"
              >
                <LogOut className="size-3.5" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Subtle inline theme toggle button (hidden when collapsed) */}
          <button
            type="button"
            title={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
            aria-label="Toggle theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground cursor-pointer group-data-[collapsible=icon]:hidden"
          >
            <Sun className="hidden size-3.5 dark:block" strokeWidth={1.75} />
            <Moon className="block size-3.5 dark:hidden" strokeWidth={1.75} />
          </button>
        </div>
      </SidebarFooter>

      <SidebarRail />

      {!isClientOnly && (
        <UpgradeProModal
          open={proModalOpen}
          onOpenChange={setProModalOpen}
          studioName={studioName}
        />
      )}

      {/* Apple-Native Sign Out Confirmation Dialog */}
      <Dialog
        open={signOutOpen}
        onOpenChange={(next) => {
          if (!signingOut) setSignOutOpen(next);
        }}
      >
        <DialogContent className="max-w-[380px] overflow-hidden p-0">
          <div className="px-6 pt-6 pb-5">
            <div className="flex items-center gap-3">
              <UserAvatar
                name={userName || userInitials}
                seed={userEmail || userName}
                avatarUrl={avatarUrl}
                size="md"
                shape="circle"
              />
              <div className="min-w-0">
                <DialogTitle className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">
                  Sign out of ShipDesk?
                </DialogTitle>
                <DialogDescription className="mt-0.5 truncate text-xs text-muted-foreground">
                  {userEmail}
                </DialogDescription>
              </div>
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-muted-foreground">
              You&apos;ll be returned to the login screen. Your projects, tasks,
              and private files stay safely saved in your workspace.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border/70 bg-surface/40 px-6 py-3.5">
            <button
              type="button"
              disabled={signingOut}
              onClick={() => setSignOutOpen(false)}
              className="inline-flex h-8.5 items-center rounded-xl border border-border/80 bg-background px-3.5 text-xs font-medium text-foreground transition hover:bg-surface active:scale-[0.97] disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleConfirmSignOut}
              className="inline-flex h-8.5 min-w-[88px] items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3.5 text-xs font-medium text-white shadow-xs transition hover:bg-red-700 active:scale-[0.97] disabled:opacity-60 cursor-pointer"
            >
              {signingOut ? (
                <LoadingState>Signing out…</LoadingState>
              ) : (
                <>
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </>
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </Sidebar>
  );
}
