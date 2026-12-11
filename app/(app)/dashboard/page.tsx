import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import {
  FolderKanban,
  CheckCircle2,
  CalendarClock,
  Activity,
  Plus,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { createClient } from "@/lib/supabase/server";
import { resolveAccent } from "@/lib/accent";
import { cn } from "@/lib/utils";
import type { Project, Task, ActivityLog } from "@/types/database";

export const metadata: Metadata = {
  title: "Dashboard — MYStudio",
  description: "Overview of your active client projects, tasks, and deadlines.",
};

async function DashboardContent() {
  const user = await requireUser();
  const workspace = await getUserWorkspace(user.id);

  // Send first-time freelancers to the guided studio onboarding
  if (user.profile && !user.profile.onboarding_completed_at && workspace) {
    redirect("/onboarding");
  }

  const supabase = await createClient();

  const [projectsRes, tasksRes, activityRes] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(6)
      .returns<Project[]>(),
    supabase
      .from("tasks")
      .select("*")
      .neq("status", "done")
      .order("due_date", { ascending: true, nullsFirst: false })
      .limit(6)
      .returns<Task[]>(),
    supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(6)
      .returns<ActivityLog[]>(),
  ]);

  const projects = projectsRes.data ?? [];
  const tasks = tasksRes.data ?? [];
  const activities = activityRes.data ?? [];

  const activeProjects = projects.filter((p) => p.status === "active");
  const upcomingDeadlines = projects.filter((p) => Boolean(p.due_date));

  const firstName =
    user.fullName.trim().split(/\s+/)[0] ||
    user.email.split("@")[0] ||
    "there";
  const palette = resolveAccent(user.profile?.accent_color);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 sm:px-10 sm:py-10">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
            Good to see you, {firstName}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {workspace?.name ?? "Your Studio"} · Overview of active projects,
            tasks, and upcoming deadlines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/onboarding"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-muted-foreground transition hover:bg-surface hover:text-foreground"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            Studio Setup
          </Link>
          <Link
            href="/projects"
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

      {/* Minimalist Architectural Metrics Strip */}
      <div className="mt-6 grid grid-cols-1 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active Projects</span>
            <FolderKanban className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {activeProjects.length}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Outstanding Tasks</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {tasks.length}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Upcoming Deadlines</span>
            <CalendarClock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {upcomingDeadlines.length}
          </div>
        </div>
      </div>

      {/* 2-Column Editorial Overview */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Active Projects & Outstanding Tasks */}
        <div className="space-y-8 lg:col-span-7">
          <section>
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Active Projects
              </h2>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-foreground"
              >
                View all <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            {projects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-surface/50 px-6 py-10 text-center">
                <p className="text-sm font-medium text-foreground">
                  No projects yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Create your first project workspace and invite a client with a
                  private link.
                </p>
                <Link
                  href="/projects"
                  className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-medium text-white hover:bg-blue-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Project
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="flex items-center justify-between px-4 py-3.5 transition hover:bg-surface/80"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">
                        {project.name}
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {project.due_date
                          ? `Due ${project.due_date}`
                          : "No deadline set"}
                      </div>
                    </div>
                    <span className="ml-3 shrink-0 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-medium capitalize text-blue-600 dark:text-blue-400">
                      {project.status.replace("_", " ")}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="pb-3 text-sm font-semibold tracking-tight text-foreground">
              Outstanding Tasks
            </h2>
            {tasks.length === 0 ? (
              <div className="rounded-xl border border-border bg-surface/40 px-5 py-6 text-xs text-muted-foreground">
                No outstanding tasks right now. Tasks assigned across your
                projects will appear here.
              </div>
            ) : (
              <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between px-4 py-3 text-xs"
                  >
                    <span className="font-medium text-foreground">
                      {task.title}
                    </span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: Recent Activity */}
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2 pb-3">
            <Activity className="h-3.5 w-3.5 text-muted-foreground" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Recent Activity
            </h2>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            {activities.length === 0 ? (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Project creation, client joins, task updates, and file uploads
                will automatically appear here in real time.
              </p>
            ) : (
              <ul className="space-y-3.5">
                {activities.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2.5 text-xs text-muted-foreground"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                    <div>
                      <span className="font-medium text-foreground">
                        {item.type.replaceAll("_", " ")}
                      </span>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-6 py-10">
          <div className="h-7 w-56 animate-pulse rounded-md bg-muted" />
          <div className="mt-6 h-28 animate-pulse rounded-xl bg-muted/70" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
