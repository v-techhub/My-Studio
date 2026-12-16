import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/dal/auth";
import {
  getActiveClientOptions,
  getProjectWorkspace,
} from "@/lib/dal/projects";
import { ProjectWorkspaceHeader } from "@/components/projects/project-workspace-header";

async function ProjectLayoutContent({
  params,
  children,
}: {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
}) {
  const { id } = await params;
  const user = await requireUser();
  const workspace = await getProjectWorkspace(id, user.id);

  if (!workspace) {
    notFound();
  }

  const clients =
    workspace.myRole === "owner" ? await getActiveClientOptions() : [];

  return (
    <div className="flex min-h-full flex-col">
      <ProjectWorkspaceHeader
        workspace={workspace}
        clients={clients}
        accentColor={user.profile?.accent_color}
      />
      <div className="flex-1">{children}</div>
    </div>
  );
}

export default function ProjectWorkspaceLayout({
  params,
  children,
}: {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="border-b border-border bg-surface/40 px-5 py-6 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="mt-3 h-7 w-64 animate-pulse rounded-md bg-muted" />
            <div className="mt-5 flex gap-4">
              <div className="h-6 w-20 animate-pulse rounded bg-muted/70" />
              <div className="h-6 w-20 animate-pulse rounded bg-muted/70" />
              <div className="h-6 w-20 animate-pulse rounded bg-muted/70" />
              <div className="h-6 w-20 animate-pulse rounded bg-muted/70" />
            </div>
          </div>
        </div>
      }
    >
      <ProjectLayoutContent params={params}>{children}</ProjectLayoutContent>
    </Suspense>
  );
}
