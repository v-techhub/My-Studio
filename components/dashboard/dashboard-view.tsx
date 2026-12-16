"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  FolderKanban,
  CheckCircle2,
  CalendarClock,
  MessageSquare,
  Plus,
  UserPlus,
  ArrowUpRight,
  Check,
  Activity,
  Link2,
  Circle,
  CheckSquare,
  FolderLock,
} from "lucide-react";
import { toggleTaskDoneAction } from "@/features/tasks/quick-actions";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { StudioToast, useStudioToast } from "@/components/ui/studio-toast";
import { resolveAccent } from "@/lib/accent";
import type { DashboardData, DashboardTaskItem } from "@/lib/dal/dashboard";
import { cn } from "@/lib/utils";

type TaskFilter = "all" | "mine" | "client";

function getDeadlineMeta(
  isoDate: string,
  todayIso: string
): {
  label: string;
  tone: "overdue" | "soon" | "normal";
} {
  const [ty, tm, td] = todayIso.split("-").map(Number);
  const startOfToday = Date.UTC(ty, (tm || 1) - 1, td || 1);
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return { label: isoDate, tone: "normal" };
  const targetMs = Date.UTC(y, m - 1, d);
  const diffDays = Math.round(
    (targetMs - startOfToday) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    return { label: `${Math.abs(diffDays)}d overdue`, tone: "overdue" };
  }
  if (diffDays === 0) return { label: "Today", tone: "soon" };
  if (diffDays === 1) return { label: "Tomorrow", tone: "soon" };
  if (diffDays <= 7) return { label: `In ${diffDays}d`, tone: "soon" };
  return {
    label: new Date(targetMs).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
    tone: "normal",
  };
}

function formatShortDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function DashboardView({
  firstName,
  studioName,
  discipline,
  accentColor,
  todayIso,
  data,
  needsProfileBackfill = false,
}: {
  firstName: string;
  studioName: string;
  discipline?: string | null;
  accentColor?: string | null;
  todayIso: string;
  data: DashboardData;
  needsProfileBackfill?: boolean;
}) {
  const palette = resolveAccent(accentColor);
  const [taskFilter, setTaskFilter] = React.useState<TaskFilter>("all");
  const [completedIds, setCompletedIds] = React.useState<Set<string>>(
    () => new Set()
  );
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const { toast, showToast } = useStudioToast();

  const handleToggleTask = async (task: DashboardTaskItem) => {
    const isNowDone = !completedIds.has(task.id);
    setTogglingId(task.id);
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (isNowDone) next.add(task.id);
      else next.delete(task.id);
      return next;
    });

    const result = await toggleTaskDoneAction(
      task.id,
      isNowDone ? "done" : "todo"
    );
    setTogglingId(null);

    if (result.error) {
      // Revert optimistic toggle if RLS/network failed
      setCompletedIds((prev) => {
        const next = new Set(prev);
        if (isNowDone) next.delete(task.id);
        else next.add(task.id);
        return next;
      });
      showToast(result.error, "error");
    } else {
      showToast(
        isNowDone
          ? `Completed "${task.title}"`
          : `Reopened "${task.title}"`
      );
    }
  };

  const filteredTasks = data.tasks.filter((task) => {
    if (taskFilter === "mine") return task.assignedToMe;
    if (taskFilter === "client") return task.waitingOnClient;
    return true;
  });

  const liveOpenTasksCount = Math.max(
    0,
    data.stats.openTasksCount - completedIds.size
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      {/* Optional non-blocking notice if user signed up before running SQL migrations */}
      {needsProfileBackfill && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-xs text-amber-600 dark:text-amber-400">
          <span>
            Your account signed in before the database trigger was installed.
            Sign out and sign back in with a fresh test account, or insert your{" "}
            <code className="font-mono">profiles</code> &amp;{" "}
            <code className="font-mono">workspaces</code> row in Supabase SQL
            Editor to persist new projects.
          </span>
        </div>
      )}

      {/* Editorial Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground">
            <span>{studioName}</span>
            {discipline && (
              <>
                <span className="opacity-40">·</span>
                <span>{discipline}</span>
              </>
            )}
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[28px]">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {data.stats.activeProjectsCount} active{" "}
            {data.stats.activeProjectsCount === 1 ? "project" : "projects"} ·{" "}
            {liveOpenTasksCount} open{" "}
            {liveOpenTasksCount === 1 ? "task" : "tasks"} ·{" "}
            {data.stats.unreadMessagesCount} unread client{" "}
            {data.stats.unreadMessagesCount === 1 ? "message" : "messages"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/clients?new=1"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition hover:bg-surface"
          >
            <UserPlus className="h-3.5 w-3.5 text-muted-foreground" />
            New Client
          </Link>
          <Link
            href="/projects?new=1"
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-medium shadow-xs transition",
              palette.bg,
              palette.bgHover
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            New Project
          </Link>
        </div>
      </div>

      {/* Unified 4-Stat Architectural Strip (Single Bordered Bar) */}
      <div className="mt-6 grid grid-cols-2 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active Projects</span>
            <FolderKanban className={cn("h-3.5 w-3.5", palette.text)} />
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-foreground">
            <NumberTicker value={data.stats.activeProjectsCount} />
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            {data.projects.length} total workspaces
          </div>
        </div>

        <div className="border-l border-border p-5 sm:border-l-0">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Outstanding Tasks</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-foreground">
            <NumberTicker value={liveOpenTasksCount} />
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            {data.stats.myOpenTasksCount} on you ·{" "}
            {data.stats.clientOpenTasksCount} on client
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Due in 7 Days</span>
            <CalendarClock className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-foreground">
            <NumberTicker value={data.stats.dueInSevenDaysCount} />
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            Projects &amp; task milestones
          </div>
        </div>

        <div className="border-l border-border p-5 sm:border-l-0">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Unread Messages</span>
            <MessageSquare className={cn("h-3.5 w-3.5", palette.text)} />
          </div>
          <div className="mt-2.5 flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground">
            <NumberTicker value={data.stats.unreadMessagesCount} />
            {data.stats.unreadMessagesCount > 0 && (
              <span
                className={cn(
                  "h-2 w-2 animate-pulse rounded-full",
                  palette.dot
                )}
              />
            )}
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            {data.stats.unreadMessagesCount > 0
              ? "Client replies waiting"
              : "All caught up"}
          </div>
        </div>
      </div>

      {/* Main Asymmetric 8 / 4 Editorial Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN (8 cols): Active Projects + Outstanding Tasks */}
        <div className="space-y-8 lg:col-span-8">
          {/* ZONE A: Active Projects */}
          <section>
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Active Projects
              </h2>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-foreground"
              >
                All projects <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            {data.projects.length === 0 ? (
              /* Editorial Day-1 3-Step Studio Launchpad */
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="border-b border-border bg-surface/60 px-5 py-4">
                  <div className="text-sm font-semibold text-foreground">
                    Launch your first client workspace
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Replace WhatsApp, Google Drive, and Trello in three quick
                    steps.
                  </p>
                </div>
                <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {[
                    {
                      step: "01",
                      title: "Add a client",
                      desc: "Create a client profile with their name and email.",
                      href: "/clients?new=1",
                      cta: "Add client",
                      icon: UserPlus,
                    },
                    {
                      step: "02",
                      title: "Create a project",
                      desc: "Set scope, status, and deadline for the engagement.",
                      href: "/projects?new=1",
                      cta: "New project",
                      icon: FolderKanban,
                    },
                    {
                      step: "03",
                      title: "Share invite link",
                      desc: "Send one private link so your client joins cleanly.",
                      href: "/projects",
                      cta: "View workspaces",
                      icon: Link2,
                    },
                  ].map((item) => (
                    <Link
                      key={item.step}
                      href={item.href}
                      className="group flex flex-col justify-between p-5 transition hover:bg-surface/60"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span
                            className={cn(
                              "font-mono text-[10.5px] font-semibold",
                              palette.text
                            )}
                          >
                            STEP {item.step}
                          </span>
                          <item.icon className="h-3.5 w-3.5 text-muted-foreground transition group-hover:text-foreground" />
                        </div>
                        <div className="mt-2.5 text-xs font-semibold text-foreground">
                          {item.title}
                        </div>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                          {item.desc}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "mt-4 inline-flex items-center gap-1 text-[11.5px] font-medium",
                          palette.text
                        )}
                      >
                        {item.cta} <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {data.projects.map((project) => {
                  const pct =
                    project.totalTasks > 0
                      ? Math.round((project.doneTasks / project.totalTasks) * 100)
                      : 0;
                  return (
                    <div
                      key={project.id}
                      className="group relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface/75"
                    >
                      <span
                        className={cn(
                          "pointer-events-none absolute top-2.5 bottom-2.5 left-0 w-[2px] rounded-r-full opacity-0 transition-opacity duration-150 group-hover:opacity-100",
                          palette.bg
                        )}
                      />

                      <Link
                        href={`/projects/${project.id}`}
                        className="flex min-w-0 flex-1 items-center gap-3"
                      >
                        <span
                          className={cn(
                            "h-2 w-2 shrink-0 rounded-full",
                            project.status === "on_hold"
                              ? "bg-amber-500"
                              : project.status === "completed"
                                ? "bg-emerald-500"
                                : palette.dot
                          )}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-foreground group-hover:underline">
                              {project.name}
                            </span>
                            {project.unreadCount > 0 && (
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold",
                                  palette.soft,
                                  palette.text
                                )}
                              >
                                {project.unreadCount} new
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {project.clientName ?? "No client linked"} ·{" "}
                            <span className="capitalize">
                              {project.status.replace("_", " ")}
                            </span>
                          </div>
                        </div>
                      </Link>

                      <div className="flex items-center gap-4">
                        {/* Hover-revealed quick-jump tray */}
                        <div className="flex items-center gap-0.5 rounded-lg border border-border/80 bg-background/95 p-0.5 shadow-xs transition-all duration-150 opacity-100 sm:pointer-events-none sm:translate-x-1 sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:translate-x-0 sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:translate-x-0 sm:group-focus-within:opacity-100">
                          <Link
                            href={`/projects/${project.id}/messages`}
                            title="Messages"
                            aria-label={`Messages for ${project.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                          >
                            <MessageSquare className="h-3 w-3" />
                          </Link>
                          <Link
                            href={`/projects/${project.id}/tasks`}
                            title="Tasks"
                            aria-label={`Tasks for ${project.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                          >
                            <CheckSquare className="h-3 w-3" />
                          </Link>
                          <Link
                            href={`/projects/${project.id}/files`}
                            title="Files"
                            aria-label={`Files for ${project.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                          >
                            <FolderLock className="h-3 w-3" />
                          </Link>
                          <Link
                            href={`/projects/${project.id}`}
                            title="Open workspace"
                            aria-label={`Open ${project.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                          >
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </div>

                        {/* Task mini progress */}
                        <div className="hidden w-24 sm:block">
                          <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                            <span>
                              {project.doneTasks}/{project.totalTasks}
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className={cn("h-full rounded-full", palette.dot)}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="w-16 text-right font-mono text-[11px] text-muted-foreground">
                          {project.dueDate ? getDeadlineMeta(project.dueDate, todayIso).label : "—"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* ZONE B: Outstanding Tasks with Inline Filter & Quick-Check */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Outstanding Tasks
              </h2>

              {/* Smooth Motion Filter Pills */}
              <div className="inline-flex items-center rounded-lg border border-border bg-surface/60 p-0.5">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "mine", label: "On me" },
                    { id: "client", label: "Waiting on client" },
                  ] as const
                ).map((tab) => {
                  const active = taskFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTaskFilter(tab.id)}
                      className={cn(
                        "relative rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="dashboard-task-filter"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 -z-10 rounded-md bg-background shadow-2xs"
                        />
                      )}
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="rounded-xl border border-border bg-surface/40 px-5 py-8 text-center text-xs text-muted-foreground">
                {data.tasks.length === 0
                  ? "No outstanding tasks yet. Tasks created inside your project workspaces will appear here."
                  : "No tasks match this filter."}
              </div>
            ) : (
              <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {filteredTasks.slice(0, 8).map((task) => {
                  const isChecked = completedIds.has(task.id);
                  const deadline = task.dueDate
                    ? getDeadlineMeta(task.dueDate, todayIso)
                    : null;
                  return (
                    <div
                      key={task.id}
                      className="group relative flex items-center justify-between gap-3 px-4 py-3 text-xs transition-colors hover:bg-surface/75"
                    >
                      <span
                        className={cn(
                          "pointer-events-none absolute top-2 bottom-2 left-0 w-[2px] rounded-r-full opacity-0 transition-opacity duration-150 group-hover:opacity-100",
                          palette.bg
                        )}
                      />

                      <div className="flex min-w-0 items-center gap-3">
                        <button
                          type="button"
                          disabled={togglingId === task.id}
                          onClick={() => handleToggleTask(task)}
                          aria-label={
                            isChecked
                              ? `Mark ${task.title} incomplete`
                              : `Mark ${task.title} done`
                          }
                          className={cn(
                            "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-transform hover:scale-110 active:scale-95 cursor-pointer",
                            isChecked
                              ? cn("border-transparent", palette.bg)
                              : "border-border text-transparent hover:border-foreground/50"
                          )}
                        >
                          {isChecked ? (
                            <Check className="h-2.5 w-2.5 stroke-[2.8]" />
                          ) : (
                            <Circle className="h-2.5 w-2.5" />
                          )}
                        </button>

                        <Link
                          href={`/projects/${task.projectId}/tasks`}
                          className={cn(
                            "truncate font-medium transition",
                            isChecked
                              ? "text-muted-foreground line-through"
                              : "text-foreground hover:underline"
                          )}
                        >
                          {task.title}
                        </Link>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden rounded-md border border-border bg-surface px-2 py-0.5 text-[10.5px] text-muted-foreground sm:inline">
                          {task.projectName}
                        </span>
                        <span
                          className={cn(
                            "rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase",
                            task.priority === "urgent"
                              ? "bg-rose-500/12 text-rose-500"
                              : task.priority === "high"
                                ? "bg-amber-500/12 text-amber-500"
                                : "bg-muted text-muted-foreground"
                          )}
                        >
                          {task.priority}
                        </span>
                        {deadline && (
                          <span
                            className={cn(
                              "w-16 text-right font-mono text-[10.5px]",
                              deadline.tone === "overdue"
                                ? "text-rose-500"
                                : deadline.tone === "soon"
                                  ? "text-amber-500"
                                  : "text-muted-foreground"
                            )}
                          >
                            {deadline.label}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN (4 cols): Upcoming Deadlines + Recent Activity */}
        <div className="space-y-8 lg:col-span-4">
          {/* ZONE C: Upcoming Deadlines */}
          <section>
            <div className="flex items-center gap-2 pb-3">
              <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Upcoming Deadlines
              </h2>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              {data.deadlines.length === 0 ? (
                <p className="py-2 text-xs leading-relaxed text-muted-foreground">
                  No upcoming deadlines scheduled. Add due dates to projects or
                  tasks to track them here.
                </p>
              ) : (
                <ul className="divide-y divide-border/70">
                  {data.deadlines.map((item) => {
                    const meta = getDeadlineMeta(item.dueDate, todayIso);
                    return (
                      <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                        <Link
                          href={item.href}
                          className="group flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-foreground group-hover:underline">
                              {item.title}
                            </div>
                            <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                              {item.subtitle}
                            </div>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-medium",
                              meta.tone === "overdue"
                                ? "bg-rose-500/12 text-rose-500"
                                : meta.tone === "soon"
                                  ? "bg-amber-500/12 text-amber-500"
                                  : "bg-muted text-muted-foreground"
                            )}
                          >
                            {meta.label}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          {/* ZONE D: Recent Activity */}
          <section>
            <div className="flex items-center gap-2 pb-3">
              <Activity className="h-3.5 w-3.5 text-muted-foreground" />
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Recent Activity
              </h2>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              {data.activities.length === 0 ? (
                <p className="py-2 text-xs leading-relaxed text-muted-foreground">
                  Project creation, client joins, task updates, and private file
                  uploads will automatically stream here.
                </p>
              ) : (
                <ul className="space-y-3.5">
                  {data.activities.map((item) => (
                    <li key={item.id} className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                          palette.dot
                        )}
                      />
                      <div className="min-w-0 flex-1 text-xs">
                        <Link
                          href={`/projects/${item.projectId}`}
                          className="font-medium text-foreground hover:underline"
                        >
                          {item.summary}
                        </Link>
                        <div className="mt-0.5 font-mono text-[10.5px] text-muted-foreground">
                          {item.projectName} · {formatShortDate(item.createdAt)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
      <StudioToast toast={toast} accentColor={accentColor} />
    </div>
  );
}
