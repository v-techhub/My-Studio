import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type {
  ActivityLog,
  Project,
  ProjectMemberRole,
  ProjectStatus,
  TaskStatus,
} from "@/types/database";

export interface ProjectListItem {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  due_date: string | null;
  client_id: string | null;
  clientName: string | null;
  totalTasks: number;
  doneTasks: number;
  memberCount: number;
  unreadCount: number;
  updated_at: string;
}

export interface ProjectMemberProfile {
  id: string;
  userId: string;
  role: ProjectMemberRole;
  joinedAt: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
}

export interface ProjectWorkspaceData {
  project: Project & {
    client: { id: string; name: string; company: string | null; email: string | null } | null;
  };
  myRole: ProjectMemberRole;
  members: ProjectMemberProfile[];
  counts: {
    totalTasks: number;
    openTasks: number;
    filesCount: number;
    messagesCount: number;
  };
  activities: ActivityLog[];
}

export interface ClientOption {
  id: string;
  name: string;
  company: string | null;
}

export async function getActiveClientOptions(): Promise<ClientOption[]> {
  if (!getSupabaseEnv().isConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("clients")
    .select("id, name, company")
    .is("archived_at", null)
    .order("name", { ascending: true })
    .returns<ClientOption[]>();
  return data ?? [];
}

export async function getAccessibleProjects(
  userId: string
): Promise<ProjectListItem[]> {
  if (!getSupabaseEnv().isConfigured) return [];

  const supabase = await createClient();

  const [projectsRes, tasksRes, membersRes] = await Promise.all([
    supabase
      .from("projects")
      .select(
        "id, name, description, status, due_date, client_id, updated_at, client:clients(name)"
      )
      .order("updated_at", { ascending: false })
      .returns<
        {
          id: string;
          name: string;
          description: string | null;
          status: ProjectStatus;
          due_date: string | null;
          client_id: string | null;
          updated_at: string;
          client: { name: string } | null;
        }[]
      >(),
    supabase
      .from("tasks")
      .select("project_id, status")
      .returns<{ project_id: string; status: TaskStatus }[]>(),
    supabase
      .from("project_members")
      .select("project_id, user_id, last_read_at")
      .returns<{ project_id: string; user_id: string; last_read_at: string }[]>(),
  ]);

  const rawProjects = projectsRes.data ?? [];
  if (rawProjects.length === 0) return [];

  const taskMap = new Map<string, { total: number; done: number }>();
  for (const t of tasksRes.data ?? []) {
    const prev = taskMap.get(t.project_id) ?? { total: 0, done: 0 };
    prev.total += 1;
    if (t.status === "done") prev.done += 1;
    taskMap.set(t.project_id, prev);
  }

  const memberCountMap = new Map<string, number>();
  const myLastReadMap = new Map<string, string>();
  for (const m of membersRes.data ?? []) {
    memberCountMap.set(m.project_id, (memberCountMap.get(m.project_id) ?? 0) + 1);
    if (m.user_id === userId) {
      myLastReadMap.set(m.project_id, m.last_read_at);
    }
  }

  const { data: incomingMessages } = await supabase
    .from("messages")
    .select("project_id, sender_id, created_at")
    .in(
      "project_id",
      rawProjects.map((p) => p.id)
    )
    .neq("sender_id", userId)
    .order("created_at", { ascending: false })
    .limit(200)
    .returns<{ project_id: string; sender_id: string; created_at: string }[]>();

  const unreadMap = new Map<string, number>();
  for (const msg of incomingMessages ?? []) {
    const lastRead = myLastReadMap.get(msg.project_id);
    if (!lastRead || new Date(msg.created_at) > new Date(lastRead)) {
      unreadMap.set(msg.project_id, (unreadMap.get(msg.project_id) ?? 0) + 1);
    }
  }

  return rawProjects.map((p) => {
    const tCounts = taskMap.get(p.id) ?? { total: 0, done: 0 };
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      status: p.status,
      due_date: p.due_date,
      client_id: p.client_id,
      clientName: p.client?.name ?? null,
      totalTasks: tCounts.total,
      doneTasks: tCounts.done,
      memberCount: memberCountMap.get(p.id) ?? 1,
      unreadCount: unreadMap.get(p.id) ?? 0,
      updated_at: p.updated_at,
    };
  });
}

export async function getProjectWorkspace(
  projectId: string,
  userId: string
): Promise<ProjectWorkspaceData | null> {
  if (!getSupabaseEnv().isConfigured) return null;

  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*, client:clients(id, name, company, email)")
    .eq("id", projectId)
    .maybeSingle<
      Project & {
        client: {
          id: string;
          name: string;
          company: string | null;
          email: string | null;
        } | null;
      }
    >();

  if (!project) return null;

  const [membersRes, tasksRes, filesRes, messagesRes, activityRes] =
    await Promise.all([
      supabase
        .from("project_members")
        .select(
          "id, user_id, role, joined_at, profile:profiles(full_name, email, avatar_path)"
        )
        .eq("project_id", projectId)
        .order("joined_at", { ascending: true })
        .returns<
          {
            id: string;
            user_id: string;
            role: ProjectMemberRole;
            joined_at: string;
            profile: {
              full_name: string;
              email: string;
              avatar_path: string | null;
            } | null;
          }[]
        >(),
      supabase
        .from("tasks")
        .select("status")
        .eq("project_id", projectId)
        .returns<{ status: TaskStatus }[]>(),
      supabase
        .from("files")
        .select("id", { count: "exact", head: true })
        .eq("project_id", projectId),
      supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("project_id", projectId),
      supabase
        .from("activity_logs")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false })
        .limit(10)
        .returns<ActivityLog[]>(),
    ]);

  const rawMembers = membersRes.data ?? [];
  const me = rawMembers.find((m) => m.user_id === userId);
  const myRole: ProjectMemberRole = me?.role ?? "client";

  const members: ProjectMemberProfile[] = rawMembers.map((m) => ({
    id: m.id,
    userId: m.user_id,
    role: m.role,
    joinedAt: m.joined_at,
    fullName:
      m.profile?.full_name?.trim() ||
      m.profile?.email?.split("@")[0] ||
      "Participant",
    email: m.profile?.email ?? "",
    avatarUrl: m.profile?.avatar_path?.trim() || null,
  }));

  const tasks = tasksRes.data ?? [];

  return {
    project,
    myRole,
    members,
    counts: {
      totalTasks: tasks.length,
      openTasks: tasks.filter((t) => t.status !== "done").length,
      filesCount: filesRes.count ?? 0,
      messagesCount: messagesRes.count ?? 0,
    },
    activities: activityRes.data ?? [],
  };
}
