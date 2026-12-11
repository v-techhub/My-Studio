import { Suspense } from "react";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { AppSidebar } from "@/components/app/sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const workspace = await getUserWorkspace(user.id);

  const displayName = user.fullName || user.email.split("@")[0] || "My";
  const firstName = displayName.split(/\s+/)[0] || "My";
  const studioName = workspace?.name ?? `${firstName}'s Studio`;
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);

  return (
    <SidebarProvider>
      <AppSidebar
        studioName={studioName}
        discipline={user.profile?.discipline}
        accentColor={user.profile?.accent_color}
        userName={displayName}
        userEmail={user.email}
        userInitials={initials || "MS"}
        avatarUrl={user.avatarUrl}
      />
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border/60 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <span className="text-xs font-medium text-muted-foreground">
              {studioName}
            </span>
          </div>
        </header>
        <div className="flex flex-1 flex-col">{children}</div>
      </SidebarInset>
    </SidebarProvider>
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
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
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
