import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/dal/auth";
import { getProjectWorkspace } from "@/lib/dal/projects";
import { getProjectFiles } from "@/lib/dal/files";
import { ProjectFilesView } from "@/components/files/project-files-view";

async function ProjectFilesContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const [workspace, files] = await Promise.all([
    getProjectWorkspace(id, user.id),
    getProjectFiles(id),
  ]);

  if (!workspace) {
    notFound();
  }

  return (
    <ProjectFilesView
      projectId={id}
      currentUserId={user.id}
      myRole={workspace.myRole}
      files={files}
      accentColor={user.profile?.accent_color}
    />
  );
}

export default function ProjectFilesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
          <div className="h-7 w-48 animate-pulse rounded-md bg-muted" />
          <div className="mt-5 h-32 animate-pulse rounded-2xl bg-muted/50" />
          <div className="mt-6 h-48 animate-pulse rounded-xl bg-muted/60" />
        </div>
      }
    >
      <ProjectFilesContent params={params} />
    </Suspense>
  );
}
