import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/dal/auth";
import { getProjectWorkspace } from "@/lib/dal/projects";
import { getProjectTasks } from "@/lib/dal/tasks";
import { getProjectFiles } from "@/lib/dal/files";
import { ProjectTasksView } from "@/components/tasks/project-tasks-view";

async function ProjectTasksContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const [workspace, tasks, files] = await Promise.all([
    getProjectWorkspace(id, user.id),
    getProjectTasks(id),
    getProjectFiles(id),
  ]);

  if (!workspace) {
    notFound();
  }

  return (
    <ProjectTasksView
      projectId={id}
      myRole={workspace.myRole}
      currentUserId={user.id}
      tasks={tasks}
      members={workspace.members}
      files={files}
      accentColor={user.profile?.accent_color}
    />
  );
}

export default function ProjectTasksPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full px-5 py-8 sm:px-8">
          <div className="h-7 w-40 animate-pulse rounded-md bg-muted" />
          <div className="mt-5 h-10 w-80 animate-pulse rounded-lg bg-muted/70" />
          <div className="mt-6 h-56 animate-pulse rounded-xl bg-muted/60" />
        </div>
      }
    >
      <ProjectTasksContent params={params} />
    </Suspense>
  );
}
