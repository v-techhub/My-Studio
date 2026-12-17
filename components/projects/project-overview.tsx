import Link from "next/link";
import {
  MessageSquare,
  CheckSquare,
  FolderLock,
  ArrowUpRight,
  Users,
  Activity,
} from "lucide-react";
import { InviteClientPanel } from "./invite-client-panel";
import { UserAvatar } from "@/components/ui/user-avatar";
import { resolveAccent } from "@/lib/accent";
import type { ProjectWorkspaceData } from "@/lib/dal/projects";
import type { ProjectInvitationItem } from "@/lib/dal/invitations";
import type { ActivityLog } from "@/types/database";
import { cn } from "@/lib/utils";

function describeActivity(log: ActivityLog): string {
  const payload = log.payload ?? {};
  switch (log.type) {
    case "project_created":
      return "Created this project workspace";
    case "project_status_changed":
      return `Updated status to ${String(payload.to ?? "").replace("_", " ")}`;
    case "member_joined":
      return "Client joined the workspace";
    case "task_created":
      return `Created task "${String(payload.title ?? "Untitled")}"`;
    case "task_status_changed":
      return `Moved "${String(payload.title ?? "Task")}" to ${String(payload.to ?? "").replace("_", " ")}`;
    case "file_uploaded":
      return `Uploaded ${String(payload.name ?? "a file")}`;
    default:
      return "Updated project";
  }
}

export function ProjectOverview({
  workspace,
  invitations = [],
  accentColor,
}: {
  workspace: ProjectWorkspaceData;
  invitations?: ProjectInvitationItem[];
  accentColor?: string | null;
}) {
  const palette = resolveAccent(accentColor);
  const { project, myRole, members, counts, activities } = workspace;
  const baseHref = `/projects/${project.id}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left (8 cols): Project Brief + Workspace Shortcuts + Activity */}
        <div className="space-y-8 lg:col-span-8">
          {/* Project Description / Brief */}
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
              Project Brief
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {project.description ||
                "No project brief added yet. Edit this project to share deliverables, goals, and key context with your client."}
            </p>
          </section>

          {/* 3 Workspace Module Shortcuts */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                label: "Messages",
                href: `${baseHref}/messages`,
                count: `${counts.messagesCount} ${counts.messagesCount === 1 ? "message" : "messages"}`,
                icon: MessageSquare,
              },
              {
                label: "Tasks",
                href: `${baseHref}/tasks`,
                count: `${counts.openTasks} open / ${counts.totalTasks} total`,
                icon: CheckSquare,
              },
              {
                label: "Files",
                href: `${baseHref}/files`,
                count: `${counts.filesCount} private ${counts.filesCount === 1 ? "file" : "files"}`,
                icon: FolderLock,
              },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-4 transition hover:bg-surface/70"
              >
                <div className="flex items-center justify-between">
                  <item.icon className={cn("h-4 w-4", palette.text)} />
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
                </div>
                <div className="mt-4">
                  <div className="text-sm font-semibold text-foreground">
                    {item.label}
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {item.count}
                  </div>
                </div>
              </Link>
            ))}
          </section>

          {/* Project-Specific Activity */}
          <section>
            <div className="flex items-center gap-2 pb-3">
              <Activity className="h-3.5 w-3.5 text-muted-foreground" />
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Project Activity
              </h2>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              {activities.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Activity will appear here as tasks, files, and participants
                  are updated.
                </p>
              ) : (
                <ul className="space-y-3.5">
                  {activities.map((log) => (
                    <li
                      key={log.id}
                      className="flex items-start justify-between gap-3 text-xs"
                    >
                      <span className="flex items-start gap-2.5 text-foreground">
                        <span
                          className={cn(
                            "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                            palette.dot
                          )}
                        />
                        <span>{describeActivity(log)}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground">
                        {new Date(log.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* Right (4 cols): Participants + Invite Slot + Metadata */}
        <div className="space-y-6 lg:col-span-4">
          <section className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-muted-foreground">
                <Users className="h-3.5 w-3.5" />
                Participants ({members.length})
              </h2>
            </div>

            <ul className="mt-4 space-y-3">
              {members.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      name={m.fullName}
                      seed={m.userId}
                      avatarUrl={m.avatarUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-foreground">
                        {m.fullName}
                      </div>
                      <div className="truncate text-[10.5px] text-muted-foreground">
                        {m.email}
                      </div>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                      m.role === "owner"
                        ? cn(palette.soft, palette.text)
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {m.role}
                  </span>
                </li>
              ))}
            </ul>

            {myRole === "owner" && (
              <InviteClientPanel
                projectId={project.id}
                defaultEmail={project.client?.email}
                invitations={invitations}
                accentColor={accentColor}
              />
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
              Details
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="font-medium capitalize text-foreground">
                  {project.status.replace("_", " ")}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Deadline</dt>
                <dd className="font-mono text-foreground">
                  {project.due_date ?? "Not set"}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Created</dt>
                <dd className="font-mono text-foreground">
                  {new Date(project.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
