import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { ProjectStatus, TaskPriority, TaskStatus } from "@/types/database";

export interface ReportProjectItem {
  id: string;
  name: string;
  status: ProjectStatus;
  clientName: string | null;
}

export interface ReportTaskItem {
  id: string;
  project_id: string;
  projectName: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  phase: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReportActivityTimestamp {
  created_at: string;
  project_id: string;
}

export interface StudioReportsData {
  todayIso: string;
  projects: ReportProjectItem[];
  tasks: ReportTaskItem[];
  messages: ReportActivityTimestamp[];
  files: ReportActivityTimestamp[];
}

export async function getStudioReportsData(): Promise<StudioReportsData> {
  const todayIso = new Date().toISOString().slice(0, 10);

  if (!getSupabaseEnv().isConfigured) {
    return {
      todayIso,
      projects: [],
      tasks: [],
      messages: [],
      files: [],
    };
  }

  const supabase = await createClient();

  const [projectsRes, messagesRes, filesRes] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, status, client:clients(name)")
      .order("updated_at", { ascending: false })
      .returns<
        Array<{
          id: string;
          name: string;
          status: ProjectStatus;
          client: { name: string } | null;
        }>
      >(),
    supabase
      .from("messages")
      .select("project_id, created_at")
      .order("created_at", { ascending: false })
      .limit(1000)
      .returns<ReportActivityTimestamp[]>(),
    supabase
      .from("files")
      .select("project_id, created_at")
      .order("created_at", { ascending: false })
      .limit(1000)
      .returns<ReportActivityTimestamp[]>(),
  ]);

  const projects: ReportProjectItem[] = (projectsRes.data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    status: p.status,
    clientName: p.client?.name ?? null,
  }));

  const projectNameById = new Map(projects.map((p) => [p.id, p.name]));

  // Select tasks with graceful fallback if phase column migration isn't applied yet
  type RawTask = {
    id: string;
    project_id: string;
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
    phase?: string | null;
    due_date: string | null;
    created_at: string;
    updated_at: string;
  };

  let rawTasks: RawTask[] = [];
  const primaryTasks = await supabase
    .from("tasks")
    .select(
      "id, project_id, title, status, priority, phase, due_date, created_at, updated_at"
    )
    .order("created_at", { ascending: false })
    .limit(1500)
    .returns<RawTask[]>();

  if (primaryTasks.error?.code === "42703") {
    const legacy = await supabase
      .from("tasks")
      .select(
        "id, project_id, title, status, priority, due_date, created_at, updated_at"
      )
      .order("created_at", { ascending: false })
      .limit(1500)
      .returns<RawTask[]>();
    rawTasks = legacy.data ?? [];
  } else {
    rawTasks = primaryTasks.data ?? [];
  }

  const tasks: ReportTaskItem[] = rawTasks.map((t) => ({
    id: t.id,
    project_id: t.project_id,
    projectName: projectNameById.get(t.project_id) ?? "Project",
    title: t.title,
    status: t.status,
    priority: t.priority,
    phase: t.phase ?? null,
    due_date: t.due_date,
    created_at: t.created_at,
    updated_at: t.updated_at,
  }));

  return {
    todayIso,
    projects,
    tasks,
    messages: messagesRes.data ?? [],
    files: filesRes.data ?? [],
  };
}
