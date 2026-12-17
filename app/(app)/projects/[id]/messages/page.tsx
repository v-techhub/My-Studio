import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/dal/auth";
import { getProjectWorkspace } from "@/lib/dal/projects";
import { getProjectMessages } from "@/lib/dal/messages";
import { getProjectFiles } from "@/lib/dal/files";
import { ProjectMessagesView } from "@/components/messages/project-messages-view";

async function ProjectMessagesContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const [workspace, messages, files] = await Promise.all([
    getProjectWorkspace(id, user.id),
    getProjectMessages(id),
    getProjectFiles(id),
  ]);

  if (!workspace) {
    notFound();
  }

  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const yesterdayKey = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  return (
    <ProjectMessagesView
      projectId={id}
      projectName={workspace.project.name}
      currentUserId={user.id}
      currentUserName={user.fullName || user.email.split("@")[0] || "You"}
      currentUserEmail={user.email}
      currentUserAvatarUrl={user.avatarUrl}
      members={workspace.members}
      files={files}
      initialMessages={messages}
      todayKey={todayKey}
      yesterdayKey={yesterdayKey}
      accentColor={user.profile?.accent_color}
    />
  );
}

export default function ProjectMessagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full px-5 py-6 sm:px-8">
          <div className="h-[520px] animate-pulse rounded-2xl border border-border bg-muted/40" />
        </div>
      }
    >
      <ProjectMessagesContent params={params} />
    </Suspense>
  );
}
