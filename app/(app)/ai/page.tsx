import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { getAccessibleProjects } from "@/lib/dal/projects";
import { AiWorkspaceView } from "@/components/ai/ai-workspace-view";

export const metadata: Metadata = {
  title: "ShipDesk AI — Coming Soon",
  description:
    "AI workspace assistant for roadmaps, client updates, and project intelligence.",
};

async function AiContent() {
  const user = await requireUser();
  const [workspace, projects] = await Promise.all([
    getUserWorkspace(user.id),
    getAccessibleProjects(user.id),
  ]);

  if (!workspace) {
    redirect("/projects");
  }

  const firstName =
    user.fullName.trim().split(/\s+/)[0] ||
    user.email.split("@")[0] ||
    "there";

  return (
    <AiWorkspaceView
      firstName={firstName}
      studioName={workspace.name}
      recentProjects={projects.slice(0, 4)}
      accentColor={user.profile?.accent_color}
    />
  );
}

export default function AiPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70dvh] w-full flex-col justify-start px-5 py-10 sm:px-8">
          <div className="h-24 w-24 animate-pulse rounded-full bg-muted" />
          <div className="mt-6 h-7 w-64 animate-pulse rounded-md bg-muted" />
          <div className="mt-7 h-36 w-full animate-pulse rounded-2xl bg-muted/60" />
        </div>
      }
    >
      <AiContent />
    </Suspense>
  );
}
