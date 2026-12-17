import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { TaskPriority, TaskStatus } from "@/types/database";

export interface ProjectTaskItem {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  phase: string | null;
  assignee_id: string | null;
  assigneeName: string | null;
  assigneeAvatarUrl: string | null;
  start_date: string | null;
  due_date: string | null;
  isOverdue: boolean;
  position: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface TaskRow {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  phase?: string | null;
  assignee_id: string | null;
  start_date?: string | null;
  due_date: string | null;
  position: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  assignee: {
    full_name: string | null;
    email: string;
    avatar_path: string | null;
  } | null;
}

export async function getProjectTasks(
  projectId: string
): Promise<ProjectTaskItem[]> {
  if (!getSupabaseEnv().isConfigured) return [];

  const supabase = await createClient();
  let rows: TaskRow[] | null = null;

  const primary = await supabase
    .from("tasks")
    .select(
      "id, project_id, title, description, status, priority, phase, assignee_id, start_date, due_date, position, created_by, created_at, updated_at, assignee:profiles!tasks_assignee_id_fkey(full_name, email, avatar_path)"
    )
    .eq("project_id", projectId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: false })
    .returns<TaskRow[]>();

  if (primary.error?.code === "42703") {
    // Fallback if 202612170001_task_timeline_fields.sql has not been applied yet
    const legacy = await supabase
      .from("tasks")
      .select(
        "id, project_id, title, description, status, priority, assignee_id, due_date, position, created_by, created_at, updated_at, assignee:profiles!tasks_assignee_id_fkey(full_name, email, avatar_path)"
      )
      .eq("project_id", projectId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: false })
      .returns<TaskRow[]>();
    rows = legacy.data;
  } else {
    rows = primary.data;
  }

  const todayIso = new Date().toISOString().slice(0, 10);

  return (rows ?? []).map((row) => ({
    id: row.id,
    project_id: row.project_id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    phase: row.phase ?? null,
    assignee_id: row.assignee_id,
    assigneeName:
      row.assignee?.full_name?.trim() || row.assignee?.email || null,
    assigneeAvatarUrl: row.assignee?.avatar_path?.trim() || null,
    start_date: row.start_date ?? null,
    due_date: row.due_date,
    isOverdue:
      Boolean(row.due_date) &&
      row.status !== "done" &&
      (row.due_date as string) < todayIso,
    position: row.position,
    created_by: row.created_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));
}
