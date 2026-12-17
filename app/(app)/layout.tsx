import { Suspense } from "react";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { getSidebarProjects } from "@/lib/dal/dashboard";
import { mergeUserPreferences } from "@/features/settings/schemas";
import { AppSidebar } from "@/components/app/sidebar";
import { AppHeader } from "@/components/app/app-header";
import { WorkspaceTourProvider } from "@/components/tour/workspace-tour";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const [workspace, activeProjects] = await Promise.all([
    getUserWorkspace(user.id),
    getSidebarProjects(user.id),
  ]);

  const isClientOnly = !workspace;
  const displayName = user.fullName || user.email.split("@")[0] || "My";
  const firstName = displayName.split(/\s+/)[0] || "My";
  const studioName = isClientOnly
    ? "ShipDesk Portal"
    : workspace?.name ?? `${firstName}'s Studio`;
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);

  const userPrefs = mergeUserPreferences(user.profile?.preferences);
  const tourCompleted = Boolean(user.profile?.preferences?.tourCompletedAt);

  return (
    <WorkspaceTourProvider
      studioName={studioName}
      firstName={firstName}
      userId={user.id}
      initialTourCompleted={tourCompleted}
      isClientOnly={isClientOnly}
    >
      <SidebarProvider>
      <AppSidebar
        studioName={studioName}
        discipline={user.profile?.discipline}
        accentColor={user.profile?.accent_color}
        userName={displayName}
        userEmail={user.email}
        userInitials={initials || "MS"}
        avatarUrl={user.avatarUrl}
        activeProjects={activeProjects}
        isClientOnly={isClientOnly}
      />
      <SidebarInset>
        <AppHeader
          studioName={studioName}
          accentColor={user.profile?.accent_color}
          isClientOnly={isClientOnly}
          activeProjects={activeProjects}
          userId={user.id}
          userName={displayName}
          userAvatarUrl={user.avatarUrl}
          soundCuesEnabled={userPrefs.notifications.soundCues}
        />
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </SidebarInset>
    </SidebarProvider>
    </WorkspaceTourProvider>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen bg-background">
          <div className="hidden w-64 shrink-0 border-r border-border bg-surface/60 md:block" />
          <div className="flex-1 p-8">
            <div className="h-7 w-48 animate-pulse rounded-md bg-muted" />
            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              <div className="h-24 animate-pulse rounded-xl bg-muted/70" />
              <div className="h-24 animate-pulse rounded-xl bg-muted/70" />
              <div className="h-24 animate-pulse rounded-xl bg-muted/70" />
              <div className="h-24 animate-pulse rounded-xl bg-muted/70" />
            </div>
          </div>
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
