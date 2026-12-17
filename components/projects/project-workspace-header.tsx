"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  LayoutGrid,
  MessageSquare,
  CheckSquare,
  FolderLock,
  Folder,
  Pencil,
  Share2,
  UserPlus,
  Check,
  Tag,
  AlignLeft,
  Users,
  CalendarRange,
  Flag,
} from "lucide-react";
import { updateProjectStatusAction } from "@/features/projects/actions";
import { ProjectDrawer } from "./project-drawer";
import { UserAvatar } from "@/components/ui/user-avatar";
import { resolveAccent } from "@/lib/accent";
import type { ClientOption, ProjectWorkspaceData } from "@/lib/dal/projects";
import type { ProjectStatus } from "@/types/database";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<
  ProjectStatus,
  { label: string; dot: string; badge: string }
> = {
  active: {
    label: "Active",
    dot: "bg-emerald-500",
    badge:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  on_hold: {
    label: "On Hold",
    dot: "bg-amber-500",
    badge:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  completed: {
    label: "Completed",
    dot: "bg-blue-500",
    badge:
      "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },
  archived: {
    label: "Archived",
    dot: "bg-zinc-400",
    badge: "border-border bg-muted text-muted-foreground",
  },
};

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}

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
  const [copiedLink, setCopiedLink] = React.useState(false);

  const baseHref = `/projects/${project.id}`;
  const statusMeta = STATUS_STYLE[project.status] ?? STATUS_STYLE.active;

  const totalTasks = counts.totalTasks;
  const doneTasks = Math.max(0, totalTasks - counts.openTasks);
  const segments = 8;
  const filledSegments =
    totalTasks > 0 ? Math.round((doneTasks / totalTasks) * segments) : 0;

  const startLabel = formatShortDate(project.created_at);
  const dueLabel = formatShortDate(project.due_date);
  const timelineLabel = dueLabel
    ? `${startLabel} – ${dueLabel}`
    : startLabel
      ? `Started ${startLabel}`
      : "No timeline set";

  const tabs = [
    { label: "Overview", href: baseHref, icon: LayoutGrid, count: null },
    {
      label: "Tasks",
      href: `${baseHref}/tasks`,
      icon: CheckSquare,
      count: counts.openTasks,
    },
    {
      label: "Messages",
      href: `${baseHref}/messages`,
      icon: MessageSquare,
      count: counts.messagesCount,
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

  const handleShare = async () => {
    try {
      const url = `${window.location.origin}${baseHref}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="border-b border-border/70 bg-background">
      <div className="w-full px-5 pt-4 sm:px-8">
        {/* Top Row: Breadcrumb + Compact Action Buttons (Relatio style) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1.5 text-xs">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Projects</span>
            </Link>
            <span className="text-muted-foreground/45">/</span>
            <span className="truncate font-medium text-foreground">
              {project.name}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isOwner && (
              <Link
                href={baseHref}
                className="inline-flex h-7.5 items-center gap-1.5 rounded-lg border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground shadow-2xs transition duration-150 hover:bg-surface active:scale-[0.97]"
              >
                <UserPlus className="h-3 w-3 text-muted-foreground" />
                <span>Invite</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex h-7.5 items-center gap-1.5 rounded-lg border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground shadow-2xs transition duration-150 hover:bg-surface active:scale-[0.97] cursor-pointer"
            >
              {copiedLink ? (
                <Check className="h-3 w-3 text-emerald-500" />
              ) : (
                <Share2 className="h-3 w-3 text-muted-foreground" />
              )}
              <span>{copiedLink ? "Copied" : "Share"}</span>
            </button>

            {isOwner && (
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex h-7.5 items-center gap-1.5 rounded-lg border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground shadow-2xs transition duration-150 hover:bg-surface active:scale-[0.97] cursor-pointer"
              >
                <Pencil className="h-3 w-3 text-muted-foreground" />
                <span>Edit</span>
              </button>
            )}
          </div>
        </div>

        {/* Project Title + Inline Client Badge */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-surface text-muted-foreground">
            <Folder className="h-3.5 w-3.5" />
          </span>
          <h1 className="truncate text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-[22px]">
            {project.name}
          </h1>

          {project.client &&
            (isOwner ? (
              <Link
                href={`/clients/${project.client.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface/80 px-2.5 py-0.5 text-[11.5px] font-medium text-foreground transition hover:border-foreground/25 hover:bg-surface"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                <span>{project.client.company || project.client.name}</span>
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface/80 px-2.5 py-0.5 text-[11.5px] font-medium text-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                <span>{project.client.company || project.client.name}</span>
              </span>
            ))}
        </div>

        {/* Structured Relatio-Style Project Metadata Table */}
        <div className="mt-4 grid max-w-3xl grid-cols-[112px_minmax(0,1fr)] items-center gap-x-4 gap-y-2.5 text-xs sm:grid-cols-[124px_minmax(0,1fr)]">
          {/* Status */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Tag className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span>Status</span>
          </div>
          <div>
            {isOwner ? (
              <div className="relative inline-flex items-center">
                <span
                  className={cn(
                    "pointer-events-none absolute left-2 h-1.5 w-1.5 rounded-[2px]",
                    statusMeta.dot
                  )}
                />
                <select
                  aria-label="Project status"
                  disabled={updatingStatus}
                  value={project.status}
                  onChange={(e) =>
                    handleStatusChange(e.target.value as ProjectStatus)
                  }
                  className={cn(
                    "h-6.5 rounded-md border pr-6 pl-5 text-[11.5px] font-medium transition focus:outline-none cursor-pointer",
                    statusMeta.badge,
                    updatingStatus && "opacity-60"
                  )}
                >
                  <option value="active">Active</option>
                  <option value="on_hold">On Hold</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            ) : (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11.5px] font-medium",
                  statusMeta.badge
                )}
              >
                <span
                  className={cn("h-1.5 w-1.5 rounded-[2px]", statusMeta.dot)}
                />
                {statusMeta.label}
              </span>
            )}
          </div>

          {/* Description */}
          <div className="flex items-start gap-2 self-start pt-0.5 text-muted-foreground">
            <AlignLeft className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span>Description</span>
          </div>
          <p className="line-clamp-2 text-[12.5px] leading-relaxed text-foreground/90">
            {project.description?.trim() || (
              <span className="text-muted-foreground">
                No description added yet.
              </span>
            )}
          </p>

          {/* Assigned to (Individual Member Avatar Pills) */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span>Assigned to</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {members.slice(0, 6).map((m) => (
              <span
                key={m.id}
                title={`${m.fullName} (${m.role})`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-surface/60 py-0.5 pr-2 pl-1 text-[11.5px] font-medium text-foreground"
              >
                <UserAvatar
                  name={m.fullName}
                  seed={m.userId}
                  avatarUrl={m.avatarUrl}
                  size="xs"
                  className="h-4.5 w-4.5 text-[8px]"
                />
                <span className="max-w-[130px] truncate">{m.fullName}</span>
              </span>
            ))}
            {members.length > 6 && (
              <span className="rounded-lg border border-border/70 bg-muted/70 px-2 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground">
                +{members.length - 6}
              </span>
            )}
          </div>

          {/* Timeline */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarRange className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span>Timeline</span>
          </div>
          <div className="text-[12.5px] font-medium text-foreground">
            {timelineLabel}
          </div>

          {/* Milestones / Progress (Segmented Capsule Bar) */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Flag className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span>Milestones</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="flex items-center gap-1"
              aria-label={`${doneTasks} of ${totalTasks} tasks completed`}
            >
              {Array.from({ length: segments }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 w-5 rounded-full transition-colors duration-300 sm:w-6",
                    i < filledSegments
                      ? "bg-emerald-500"
                      : "bg-muted-foreground/20"
                  )}
                />
              ))}
            </div>
            <span className="font-mono text-[11.5px] font-semibold text-foreground">
              {doneTasks}/{totalTasks}{" "}
              <span className="font-sans font-normal text-muted-foreground">
                Completed
              </span>
            </span>
          </div>
        </div>

        {/* Hairline Workspace Tab Navigation with Apple Spring Indicator */}
        <nav
          aria-label="Project sections"
          className="no-scrollbar mt-5 flex items-center gap-1 overflow-x-auto border-t border-border/50 pt-1"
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
                  "relative inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors active:scale-[0.98]",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <tab.icon
                  className={cn("h-3.5 w-3.5", active ? palette.text : "")}
                />
                <span>{tab.label}</span>
                {tab.count !== null && tab.count > 0 && (
                  <span className="rounded-full bg-muted/80 px-1.5 py-0.2 font-mono text-[10px] text-muted-foreground">
                    {tab.count}
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId="projectWorkspaceTabIndicator"
                    transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                    className="pointer-events-none absolute right-1 bottom-0 left-1 h-[2px] rounded-full bg-foreground"
                  />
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
