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
  Activity,
  Link2,
  CheckSquare,
  FolderLock,
  BarChart3,
  Sparkles,
  Check,
} from "lucide-react";
import { toggleTaskDoneAction } from "@/features/tasks/quick-actions";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { StudioToast, useStudioToast } from "@/components/ui/studio-toast";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { AiLiquidOrb } from "@/components/ai/ai-liquid-orb";
import { resolveAccent } from "@/lib/accent";
import { playTaskComplete, playUiTick } from "@/lib/audio/sound-cues";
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

/** Layered 3D-tilted frosted glass empty-state badge (Raycast / Apple style) */
function GlassEmptyBadge({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-8 text-center">
      <div className="relative mb-3.5 h-12 w-12">
        <span
          aria-hidden="true"
          className="absolute inset-0 -rotate-12 rounded-2xl border border-border/60 bg-gradient-to-tr from-blue-500/15 to-violet-500/10"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 rotate-6 rounded-2xl border border-border/70 bg-surface/80 backdrop-blur-sm"
        />
        <span className="relative flex h-full w-full items-center justify-center rounded-2xl border border-border/80 bg-background/95 text-muted-foreground shadow-xs backdrop-blur-md">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="text-xs font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-xs text-[11.5px] leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

/** Animated Apple-style SVG checkmark draw for dashboard task completion */
function AnimatedTaskCheck({
  checked,
  disabled,
  onClick,
  label,
  activeBg,
}: {
  checked: boolean;
  disabled: boolean;
  onClick: () => void;
  label: string;
  activeBg: string;
}) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      whileHover={{ scale: 1.12 }}
      whileTap={{ scale: 0.88 }}
      transition={{ type: "spring", stiffness: 520, damping: 28 }}
      className={cn(
        "relative flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer",
        checked
          ? cn("border-transparent shadow-2xs", activeBg)
          : "border-border/90 bg-background hover:border-foreground/50"
      )}
    >
      <svg
        viewBox="0 0 12 12"
        className="h-2.5 w-2.5 overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M2.2 6.3L4.8 8.8L9.8 3.4"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{
            pathLength: checked ? 1 : 0,
            opacity: checked ? 1 : 0,
          }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </motion.button>
  );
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
    if (isNowDone) playTaskComplete();
    else playUiTick();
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

  // Overall studio task completion for velocity bar
  const totalStudioTasks = data.projects.reduce((s, p) => s + p.totalTasks, 0);
  const totalStudioDone =
    data.projects.reduce((s, p) => s + p.doneTasks, 0) + completedIds.size;
  const studioCompletionPct =
    totalStudioTasks > 0
      ? Math.min(100, Math.round((totalStudioDone / totalStudioTasks) * 100))
      : 0;
  const filledVelocitySegments = Math.round((studioCompletionPct / 100) * 8);

  return (
    <div className="w-full px-5 py-7 sm:px-8 sm:py-8">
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
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-wrap items-end justify-between gap-4 pb-6"
      >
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
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3.5 text-xs font-medium text-foreground shadow-2xs transition duration-150 hover:bg-surface active:scale-[0.97]"
          >
            <UserPlus className="h-3.5 w-3.5 text-muted-foreground" />
            New Client
          </Link>
          <Link
            href="/projects?new=1"
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-medium shadow-xs transition duration-150 active:scale-[0.97]",
              palette.bg,
              palette.bgHover
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            New Project
          </Link>
        </div>
      </motion.div>

      {/* Elevated 4-Card Cursor-Tracking KPI Bento */}
      <div data-tour-id="tour-dashboard-kpis" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Active Projects",
            value: data.stats.activeProjectsCount,
            sub: `${data.projects.length} total workspaces`,
            icon: FolderKanban,
            iconTint: "bg-blue-500/10 text-blue-500 border-blue-500/20",
            spotlight: "rgba(59, 130, 246, 0.11)",
            href: "/projects",
          },
          {
            label: "Outstanding Tasks",
            value: liveOpenTasksCount,
            sub: `${data.stats.myOpenTasksCount} on you · ${data.stats.clientOpenTasksCount} on client`,
            icon: CheckCircle2,
            iconTint: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
            spotlight: "rgba(16, 185, 129, 0.11)",
            href: "/projects",
          },
          {
            label: "Due in 7 Days",
            value: data.stats.dueInSevenDaysCount,
            sub: "Projects & task milestones",
            icon: CalendarClock,
            iconTint: "bg-amber-500/10 text-amber-500 border-amber-500/20",
            spotlight: "rgba(245, 158, 11, 0.11)",
            href: "/reports",
          },
          {
            label: "Unread Messages",
            value: data.stats.unreadMessagesCount,
            sub:
              data.stats.unreadMessagesCount > 0
                ? "Client replies waiting"
                : "All caught up",
            icon: MessageSquare,
            iconTint: "bg-violet-500/10 text-violet-500 border-violet-500/20",
            spotlight: "rgba(139, 92, 246, 0.11)",
            href: "/projects",
            pulse: data.stats.unreadMessagesCount > 0,
          },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.22,
              delay: idx * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Link href={stat.href} className="block h-full active:scale-[0.99] transition-transform duration-100">
              <SpotlightCard spotlightColor={stat.spotlight} className="h-full p-4.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </span>
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-lg border",
                      stat.iconTint
                    )}
                  >
                    <stat.icon className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2 text-[26px] leading-none font-semibold tracking-[-0.03em] text-foreground">
                  <NumberTicker value={stat.value} />
                  {stat.pulse && (
                    <span className="h-2 w-2 animate-pulse rounded-full bg-violet-500" />
                  )}
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="truncate">{stat.sub}</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 opacity-0 transition-all duration-150 group-hover/spot:translate-x-0.5 group-hover/spot:-translate-y-0.5 group-hover/spot:opacity-70" />
                </div>
              </SpotlightCard>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Studio Velocity & Floating 3D ShipDesk AI Highlight Strip */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="mt-4"
      >
        <SpotlightCard
          spotlightColor="rgba(99, 102, 241, 0.12)"
          className="px-5 py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <AiLiquidOrb size={44} className="shrink-0" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold tracking-[-0.01em] text-foreground">
                    Studio Delivery Velocity
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.2 font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {studioCompletionPct}% shipped
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-1.5 w-5 rounded-full transition-colors duration-300",
                          i < filledVelocitySegments
                            ? "bg-emerald-500"
                            : "bg-muted-foreground/20"
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {totalStudioDone} of {totalStudioTasks} deliverables completed across active projects
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/reports"
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3 text-xs font-medium text-foreground shadow-2xs transition hover:bg-surface active:scale-[0.97]"
              >
                <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Reports</span>
              </Link>
              <Link
                href="/ai"
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3 text-xs font-medium text-blue-600 transition hover:bg-blue-500/15 active:scale-[0.97] dark:text-blue-400"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>ShipDesk AI</span>
              </Link>
            </div>
          </div>
        </SpotlightCard>
      </motion.div>

      {/* Main Asymmetric 8 / 4 Editorial Grid */}
      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* LEFT COLUMN (8 cols): Active Projects + Outstanding Tasks */}
        <div className="space-y-7 lg:col-span-8">
          {/* ZONE A: Active Projects */}
          <section>
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-sm font-semibold tracking-[-0.015em] text-foreground">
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
              <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
                <div className="border-b border-border/70 bg-surface/60 px-5 py-4">
                  <div className="text-sm font-semibold text-foreground">
                    Launch your first client workspace
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Replace WhatsApp, Google Drive, and Trello in three quick
                    steps.
                  </p>
                </div>
                <div className="grid grid-cols-1 divide-y divide-border/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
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
                      className="group flex flex-col justify-between p-5 transition hover:bg-surface/60 active:scale-[0.99]"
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
              <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
                {data.projects.map((project) => {
                  const pct =
                    project.totalTasks > 0
                      ? Math.round((project.doneTasks / project.totalTasks) * 100)
                      : 0;
                  const segs = 6;
                  const filled =
                    project.totalTasks > 0
                      ? Math.round((project.doneTasks / project.totalTasks) * segs)
                      : 0;

                  return (
                    <div
                      key={project.id}
                      className="group relative flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-surface/70"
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
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-[13.5px] font-medium text-foreground group-hover:underline">
                              {project.name}
                            </span>
                            {project.clientName && (
                              <span className="hidden items-center gap-1 rounded-full border border-border/70 bg-surface px-2 py-0.2 text-[10.5px] font-medium text-muted-foreground sm:inline-flex">
                                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                                {project.clientName}
                              </span>
                            )}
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
                          <div className="mt-0.5 text-[11px] text-muted-foreground">
                            <span className="capitalize">
                              {project.status.replace("_", " ")}
                            </span>
                            <span className="mx-1.5 opacity-45">·</span>
                            <span>
                              {project.doneTasks}/{project.totalTasks} tasks done
                            </span>
                          </div>
                        </div>
                      </Link>

                      <div className="flex items-center gap-4">
                        {/* Hover-revealed Apple quick-jump pill */}
                        <div className="flex items-center gap-0.5 rounded-xl border border-border/80 bg-background/95 p-0.5 shadow-xs backdrop-blur-sm transition-all duration-150 opacity-100 sm:pointer-events-none sm:translate-x-1 sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:translate-x-0 sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:translate-x-0 sm:group-focus-within:opacity-100">
                          <Link
                            href={`/projects/${project.id}/messages`}
                            title="Messages"
                            aria-label={`Messages for ${project.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.94]"
                          >
                            <MessageSquare className="h-3 w-3" />
                          </Link>
                          <Link
                            href={`/projects/${project.id}/tasks`}
                            title="Tasks"
                            aria-label={`Tasks for ${project.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.94]"
                          >
                            <CheckSquare className="h-3 w-3" />
                          </Link>
                          <Link
                            href={`/projects/${project.id}/files`}
                            title="Files"
                            aria-label={`Files for ${project.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.94]"
                          >
                            <FolderLock className="h-3 w-3" />
                          </Link>
                          <Link
                            href={`/projects/${project.id}`}
                            title="Open workspace"
                            aria-label={`Open ${project.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.94]"
                          >
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </div>

                        {/* Relatio 6-segment milestone progress bar */}
                        <div className="hidden w-28 sm:block">
                          <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                            <span>
                              {project.doneTasks}/{project.totalTasks}
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="mt-1 flex items-center gap-0.5">
                            {Array.from({ length: segs }).map((_, i) => (
                              <span
                                key={i}
                                className={cn(
                                  "h-1.5 flex-1 rounded-full transition-colors duration-300",
                                  i < filled
                                    ? "bg-emerald-500"
                                    : "bg-muted-foreground/20"
                                )}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="w-16 text-right font-mono text-[11px] text-muted-foreground">
                          {project.dueDate
                            ? getDeadlineMeta(project.dueDate, todayIso).label
                            : "—"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* ZONE B: Outstanding Tasks with Apple Spring Segmented Filter & Animated Checkmark */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
              <h2 className="text-sm font-semibold tracking-[-0.015em] text-foreground">
                Outstanding Tasks
              </h2>

              <div className="inline-flex items-center rounded-[10px] bg-muted/70 p-[3px] dark:bg-white/[0.06]">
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
                        "relative rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition-colors active:scale-[0.97] cursor-pointer",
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
                            bounce: 0,
                            duration: 0.3,
                          }}
                          className="absolute inset-0 rounded-[7px] bg-background shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="rounded-2xl border border-border/80 bg-card shadow-2xs">
                <GlassEmptyBadge
                  icon={Check}
                  title={
                    data.tasks.length === 0
                      ? "All caught up"
                      : "No tasks match this filter"
                  }
                  description={
                    data.tasks.length === 0
                      ? "Tasks created inside your project workspaces will surface here for quick daily triage."
                      : "Switch tabs above to view all open deliverables."
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
                {filteredTasks.slice(0, 8).map((task) => {
                  const isChecked = completedIds.has(task.id);
                  const deadline = task.dueDate
                    ? getDeadlineMeta(task.dueDate, todayIso)
                    : null;
                  return (
                    <div
                      key={task.id}
                      className={cn(
                        "group relative flex items-center justify-between gap-3 px-4 py-3 text-xs transition-colors",
                        isChecked
                          ? "bg-emerald-500/[0.04]"
                          : "hover:bg-surface/70"
                      )}
                    >
                      <span
                        className={cn(
                          "pointer-events-none absolute top-2 bottom-2 left-0 w-[2px] rounded-r-full opacity-0 transition-opacity duration-150 group-hover:opacity-100",
                          palette.bg
                        )}
                      />

                      <div className="flex min-w-0 items-center gap-3">
                        <AnimatedTaskCheck
                          checked={isChecked}
                          disabled={togglingId === task.id}
                          onClick={() => handleToggleTask(task)}
                          label={
                            isChecked
                              ? `Mark ${task.title} incomplete`
                              : `Mark ${task.title} done`
                          }
                          activeBg={palette.bg}
                        />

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
                        <span className="hidden rounded-md border border-border/70 bg-surface px-2 py-0.5 text-[10.5px] text-muted-foreground sm:inline">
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
        <div className="space-y-7 lg:col-span-4">
          {/* ZONE C: Upcoming Deadlines */}
          <section>
            <div className="flex items-center gap-2 pb-3">
              <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
              <h2 className="text-sm font-semibold tracking-[-0.015em] text-foreground">
                Upcoming Deadlines
              </h2>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card shadow-2xs">
              {data.deadlines.length === 0 ? (
                <GlassEmptyBadge
                  icon={CalendarClock}
                  title="Clear schedule"
                  description="Add due dates to projects or tasks to track upcoming milestones here."
                />
              ) : (
                <ul className="divide-y divide-border/60 p-4">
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
              <h2 className="text-sm font-semibold tracking-[-0.015em] text-foreground">
                Recent Activity
              </h2>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card shadow-2xs">
              {data.activities.length === 0 ? (
                <GlassEmptyBadge
                  icon={Activity}
                  title="No recent activity"
                  description="Project updates, client joins, and file uploads will stream here automatically."
                />
              ) : (
                <ul className="space-y-3.5 p-4">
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
