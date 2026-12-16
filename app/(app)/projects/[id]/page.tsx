import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/dal/auth";
import { getProjectWorkspace } from "@/lib/dal/projects";
import { getProjectInvitations } from "@/lib/dal/invitations";
import { ProjectOverview } from "@/components/projects/project-overview";

async function ProjectOverviewContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const workspace = await getProjectWorkspace(id, user.id);

  if (!workspace) {
    notFound();
  }

  const invitations =
    workspace.myRole === "owner" ? await getProjectInvitations(id) : [];

  return (
    <ProjectOverview
      workspace={workspace}
      invitations={invitations}
      accentColor={user.profile?.accent_color}
    />
  );
}

export default function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="h-32 animate-pulse rounded-xl bg-muted/60" />
              <div className="grid grid-cols-3 gap-3">
                <div className="h-24 animate-pulse rounded-xl bg-muted/60" />
                <div className="h-24 animate-pulse rounded-xl bg-muted/60" />
                <div className="h-24 animate-pulse rounded-xl bg-muted/60" />
              </div>
            </div>
            <div className="h-64 animate-pulse rounded-xl bg-muted/60 lg:col-span-4" />
          </div>
        </div>
      }
    >
      <ProjectOverviewContent params={params} />
    </Suspense>
  );
}
