import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import {
  getAccessibleProjects,
  getActiveClientOptions,
} from "@/lib/dal/projects";
import { ProjectsView } from "@/components/projects/projects-view";

export const metadata: Metadata = {
  title: "Projects — MYStudio",
  description: "Manage your dedicated client project workspaces.",
};

async function ProjectsContent() {
  const user = await requireUser();
  const [workspace, projects] = await Promise.all([
    getUserWorkspace(user.id),
    getAccessibleProjects(user.id),
  ]);

  // Client-only accounts with a single project land directly inside their workspace
  if (!workspace && projects.length === 1) {
    redirect(`/projects/${projects[0].id}`);
  }

  const clients = workspace ? await getActiveClientOptions() : [];

  return (
    <ProjectsView
      projects={projects}
      clients={clients}
      canCreate={Boolean(workspace)}
      accentColor={user.profile?.accent_color}
    />
  );
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
          <div className="h-8 w-44 animate-pulse rounded-md bg-muted" />
          <div className="mt-6 h-10 w-72 animate-pulse rounded-lg bg-muted/70" />
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="h-36 animate-pulse rounded-xl bg-muted/60" />
            <div className="h-36 animate-pulse rounded-xl bg-muted/60" />
          </div>
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
