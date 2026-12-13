import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type {
  ActivityLog,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from "@/types/database";

export interface DashboardProjectItem {
  id: string;
  name: string;
  status: ProjectStatus;
  dueDate: string | null;
  clientName: string | null;
  totalTasks: number;
  doneTasks: number;
  unreadCount: number;
  updatedAt: string;
}

export interface DashboardTaskItem {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  assigneeId: string | null;
  assignedToMe: boolean;
  waitingOnClient: boolean;
}

export interface DashboardDeadlineItem {
  id: string;
  kind: "project" | "task";
  title: string;
  subtitle: string;
  dueDate: string;
  href: string;
}

export interface DashboardActivityItem {
  id: string;
  projectId: string;
  projectName: string;
  type: ActivityLog["type"];
  summary: string;
  createdAt: string;
}

export interface DashboardData {
  projects: DashboardProjectItem[];
  tasks: DashboardTaskItem[];
  deadlines: DashboardDeadlineItem[];
  activities: DashboardActivityItem[];
  stats: {
    activeProjectsCount: number;
    openTasksCount: number;
    myOpenTasksCount: number;
    clientOpenTasksCount: number;
    dueInSevenDaysCount: number;
    unreadMessagesCount: number;
  };
}

export interface SidebarProjectLink {
  id: string;
  name: string;
  status: ProjectStatus;
  unreadCount: number;
}

function formatActivitySummary(
  log: ActivityLog,
  projectName: string
): string {
  const payload = log.payload ?? {};
  switch (log.type) {
    case "project_created":
      return `Created project ${projectName}`;
    case "project_status_changed":
      return `Changed ${projectName} status to ${String(payload.to ?? "updated").replace("_", " ")}`;
    case "member_joined":
      return `Client joined ${projectName}`;
    case "task_created":
      return `Added task "${String(payload.title ?? "Untitled")}"`;
    case "task_status_changed":
      return `Moved "${String(payload.title ?? "Task")}" to ${String(payload.to ?? "").replace("_", " ")}`;
    case "file_uploaded":
      return `Uploaded ${String(payload.name ?? "a file")}`;
    default:
      return `Updated ${projectName}`;
  }
}

export async function getSidebarProjects(
  userId: string
): Promise<SidebarProjectLink[]> {
  if (!getSupabaseEnv().isConfigured) return [];

  const supabase = await createClient();

  const [projectsRes, membershipsRes] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, status")
      .in("status", ["active", "on_hold"])
      .order("updated_at", { ascending: false })
      .limit(5)
      .returns<{ id: string; name: string; status: ProjectStatus }[]>(),
    supabase
      .from("project_members")
      .select("project_id, last_read_at")
      .eq("user_id", userId)
      .returns<{ project_id: string; last_read_at: string }[]>(),
  ]);

  const projects = projectsRes.data ?? [];
  if (projects.length === 0) return [];

  const lastReadMap = new Map(
    (membershipsRes.data ?? []).map((m) => [m.project_id, m.last_read_at])
  );

  const projectIds = projects.map((p) => p.id);
  const { data: recentMessages } = await supabase
    .from("messages")
    .select("project_id, sender_id, created_at")
    .in("project_id", projectIds)
    .neq("sender_id", userId)
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<{ project_id: string; sender_id: string; created_at: string }[]>();

  const unreadByProject = new Map<string, number>();
  for (const msg of recentMessages ?? []) {
    const lastRead = lastReadMap.get(msg.project_id);
    if (!lastRead || new Date(msg.created_at) > new Date(lastRead)) {
      unreadByProject.set(
        msg.project_id,
        (unreadByProject.get(msg.project_id) ?? 0) + 1
      );
    }
  }

  return projects.map((p) => ({
    id: p.id,
    name: p.name,
    status: p.status,
    unreadCount: unreadByProject.get(p.id) ?? 0,
  }));
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const empty: DashboardData = {
    projects: [],
    tasks: [],
    deadlines: [],
    activities: [],
    stats: {
      activeProjectsCount: 0,
      openTasksCount: 0,
      myOpenTasksCount: 0,
      clientOpenTasksCount: 0,
      dueInSevenDaysCount: 0,
      unreadMessagesCount: 0,
    },
  };

  if (!getSupabaseEnv().isConfigured) {
    return empty;
  }

  const supabase = await createClient();

  const [projectsRes, tasksRes, membershipsRes, activityRes] =
    await Promise.all([
      supabase
        .from("projects")
        .select(
          "id, name, status, due_date, updated_at, client:clients(name)"
        )
        .neq("status", "archived")
        .order("updated_at", { ascending: false })
        .limit(12)
        .returns<
          {
            id: string;
            name: string;
            status: ProjectStatus;
            due_date: string | null;
            updated_at: string;
            client: { name: string } | null;
          }[]
        >(),
      supabase
        .from("tasks")
        .select(
          "id, project_id, title, status, priority, due_date, assignee_id"
        )
        .order("due_date", { ascending: true, nullsFirst: false })
        .limit(60)
        .returns<
          {
            id: string;
            project_id: string;
            title: string;
            status: TaskStatus;
            priority: TaskPriority;
            due_date: string | null;
            assignee_id: string | null;
          }[]
        >(),
      supabase
        .from("project_members")
        .select("project_id, last_read_at")
        .eq("user_id", userId)
        .returns<{ project_id: string; last_read_at: string }[]>(),
      supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8)
        .returns<ActivityLog[]>(),
    ]);

  const rawProjects = projectsRes.data ?? [];
  const rawTasks = tasksRes.data ?? [];
  const memberships = membershipsRes.data ?? [];
  const rawActivities = activityRes.data ?? [];

  const projectNameMap = new Map(rawProjects.map((p) => [p.id, p.name]));
  const lastReadMap = new Map(
    memberships.map((m) => [m.project_id, m.last_read_at])
  );

  // Fetch unread messages across visible projects
  const unreadByProject = new Map<string, number>();
  if (rawProjects.length > 0) {
    const { data: incomingMessages } = await supabase
      .from("messages")
      .select("project_id, sender_id, created_at")
      .in(
        "project_id",
        rawProjects.map((p) => p.id)
      )
      .neq("sender_id", userId)
      .order("created_at", { ascending: false })
      .limit(150)
      .returns<{ project_id: string; sender_id: string; created_at: string }[]>();

    for (const msg of incomingMessages ?? []) {
      const lastRead = lastReadMap.get(msg.project_id);
      if (!lastRead || new Date(msg.created_at) > new Date(lastRead)) {
        unreadByProject.set(
          msg.project_id,
          (unreadByProject.get(msg.project_id) ?? 0) + 1
        );
      }
    }
  }

  // Task progress per project
  const taskCounts = new Map<string, { total: number; done: number }>();
  for (const t of rawTasks) {
    const prev = taskCounts.get(t.project_id) ?? { total: 0, done: 0 };
    prev.total += 1;
    if (t.status === "done") prev.done += 1;
    taskCounts.set(t.project_id, prev);
  }

  const projects: DashboardProjectItem[] = rawProjects.map((p) => {
    const counts = taskCounts.get(p.id) ?? { total: 0, done: 0 };
    return {
      id: p.id,
      name: p.name,
      status: p.status,
      dueDate: p.due_date,
      clientName: p.client?.name ?? null,
      totalTasks: counts.total,
      doneTasks: counts.done,
      unreadCount: unreadByProject.get(p.id) ?? 0,
      updatedAt: p.updated_at,
    };
  });

  const openTasks: DashboardTaskItem[] = rawTasks
    .filter((t) => t.status !== "done")
    .map((t) => ({
      id: t.id,
      projectId: t.project_id,
      projectName: projectNameMap.get(t.project_id) ?? "Project",
      title: t.title,
      status: t.status,
      priority: t.priority,
      dueDate: t.due_date,
      assigneeId: t.assignee_id,
      assignedToMe: t.assignee_id === userId || t.assignee_id === null,
      waitingOnClient: t.assignee_id !== null && t.assignee_id !== userId,
    }));

  // Build unified chronological upcoming deadlines (projects + open tasks)
  const deadlines: DashboardDeadlineItem[] = [
    ...projects
      .filter((p) => p.dueDate && p.status !== "completed")
      .map((p) => ({
        id: `proj-${p.id}`,
        kind: "project" as const,
        title: p.name,
        subtitle: p.clientName ? `Project · ${p.clientName}` : "Project deadline",
        dueDate: p.dueDate!,
        href: `/projects/${p.id}`,
      })),
    ...openTasks
      .filter((t) => Boolean(t.dueDate))
      .map((t) => ({
        id: `task-${t.id}`,
        kind: "task" as const,
        title: t.title,
        subtitle: `Task · ${t.projectName}`,
        dueDate: t.dueDate!,
        href: `/projects/${t.projectId}`,
      })),
  ]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  const now = new Date();
  const sevenDaysAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const dueInSevenDaysCount = deadlines.filter((d) => {
    const dt = new Date(`${d.dueDate}T23:59:59`);
    return dt <= sevenDaysAhead;
  }).length;

  const activities: DashboardActivityItem[] = rawActivities.map((log) => {
    const projectName = projectNameMap.get(log.project_id) ?? "Project";
    return {
      id: log.id,
      projectId: log.project_id,
      projectName,
      type: log.type,
      summary: formatActivitySummary(log, projectName),
      createdAt: log.created_at,
    };
  });

  const totalUnread = Array.from(unreadByProject.values()).reduce(
    (sum, n) => sum + n,
    0
  );

  return {
    projects,
    tasks: openTasks,
    deadlines,
    activities,
    stats: {
      activeProjectsCount: projects.filter((p) => p.status === "active").length,
      openTasksCount: openTasks.length,
      myOpenTasksCount: openTasks.filter((t) => t.assignedToMe).length,
      clientOpenTasksCount: openTasks.filter((t) => t.waitingOnClient).length,
      dueInSevenDaysCount,
      unreadMessagesCount: totalUnread,
    },
  };
}
