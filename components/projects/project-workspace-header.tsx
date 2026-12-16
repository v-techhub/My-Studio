"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  LayoutGrid,
  MessageSquare,
  CheckSquare,
  FolderLock,
  Pencil,
  Calendar,
} from "lucide-react";
import { updateProjectStatusAction } from "@/features/projects/actions";
import { ProjectDrawer } from "./project-drawer";
import { resolveAccent } from "@/lib/accent";
import type { ClientOption, ProjectWorkspaceData } from "@/lib/dal/projects";
import type { ProjectStatus } from "@/types/database";
import { cn } from "@/lib/utils";

export function ProjectWorkspaceHeader({
  workspace,
  clients,
  accentColor,
}: {
  workspace: ProjectWorkspaceData;
  clients: ClientOption[];
  accentColor?: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const palette = resolveAccent(accentColor);
  const { project, myRole, members, counts } = workspace;
  const isOwner = myRole === "owner";

  const [editOpen, setEditOpen] = React.useState(false);
  const [updatingStatus, setUpdatingStatus] = React.useState(false);

  const baseHref = `/projects/${project.id}`;

  const tabs = [
    { label: "Overview", href: baseHref, icon: LayoutGrid, count: null },
    {
      label: "Messages",
      href: `${baseHref}/messages`,
      icon: MessageSquare,
      count: counts.messagesCount,
    },
    {
      label: "Tasks",
      href: `${baseHref}/tasks`,
      icon: CheckSquare,
      count: counts.openTasks,
    },
    {
      label: "Files",
      href: `${baseHref}/files`,
      icon: FolderLock,
      count: counts.filesCount,
    },
  ];

  const handleStatusChange = async (next: ProjectStatus) => {
    setUpdatingStatus(true);
    await updateProjectStatusAction(project.id, next);
    setUpdatingStatus(false);
    router.refresh();
  };

  return (
    <div className="border-b border-border bg-surface/40">
      <div className="mx-auto w-full max-w-6xl px-5 pt-6 sm:px-8">
        {/* Back link */}
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Projects
        </Link>

        {/* Title Row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                {project.name}
              </h1>

              {isOwner ? (
                <select
                  aria-label="Project status"
                  disabled={updatingStatus}
                  value={project.status}
                  onChange={(e) =>
                    handleStatusChange(e.target.value as ProjectStatus)
                  }
                  className={cn(
                    "h-6 rounded-full border border-border bg-background px-2.5 text-[11px] font-medium capitalize text-foreground transition focus:outline-none cursor-pointer",
                    updatingStatus && "opacity-60"
                  )}
                >
                  <option value="active">Active</option>
                  <option value="on_hold">On Hold</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              ) : (
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize",
                    palette.soft,
                    palette.text
                  )}
                >
                  {project.status.replace("_", " ")}
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {project.client ? (
                isOwner ? (
                  <Link
                    href={`/clients/${project.client.id}`}
                    className="transition hover:text-foreground hover:underline"
                  >
                    {project.client.name}
                    {project.client.company
                      ? ` · ${project.client.company}`
                      : ""}
                  </Link>
                ) : (
                  <span>
                    {project.client.name}
                    {project.client.company
                      ? ` · ${project.client.company}`
                      : ""}
                  </span>
                )
              ) : (
                <span>No client linked</span>
              )}

              {project.due_date && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                  <Calendar className="h-3 w-3" />
                  Due {project.due_date}
                </span>
              )}
            </div>
          </div>

          {/* Right: Participant Stack + Owner Edit Button */}
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {members.slice(0, 4).map((m) => (
                <span
                  key={m.id}
                  title={`${m.fullName} (${m.role})`}
                  className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-surface text-[10px] font-semibold text-foreground"
                >
                  {m.fullName.charAt(0).toUpperCase()}
                </span>
              ))}
            </div>

            {isOwner && (
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
              >
                <Pencil className="h-3 w-3 text-muted-foreground" />
                Edit
              </button>
            )}
          </div>
        </div>

        {/* Hairline Workspace Tab Navigation */}
        <nav
          aria-label="Project sections"
          className="no-scrollbar mt-6 flex items-center gap-1 overflow-x-auto"
        >
          {tabs.map((tab) => {
            const active =
              tab.href === baseHref
                ? pathname === baseHref
                : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "relative inline-flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors",
                  active
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <tab.icon
                  className={cn("h-3.5 w-3.5", active ? palette.text : "")}
                />
                <span>{tab.label}</span>
                {tab.count !== null && tab.count > 0 && (
                  <span className="rounded-full bg-muted px-1.5 py-0.2 font-mono text-[10px] text-muted-foreground">
                    {tab.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {isOwner && (
        <ProjectDrawer
          open={editOpen}
          onOpenChange={setEditOpen}
          project={{
            id: project.id,
            name: project.name,
            description: project.description,
            client_id: project.client_id,
            status: project.status,
            due_date: project.due_date,
          }}
          clients={clients}
          accentColor={accentColor}
        />
      )}
    </div>
  );
}
