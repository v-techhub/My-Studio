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
  assignee_id: string | null;
  assigneeName: string | null;
  due_date: string | null;
  isOverdue: boolean;
  position: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export async function getProjectTasks(
  projectId: string
): Promise<ProjectTaskItem[]> {
  if (!getSupabaseEnv().isConfigured) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("tasks")
    .select(
      "id, project_id, title, description, status, priority, assignee_id, due_date, position, created_by, created_at, updated_at, assignee:profiles!tasks_assignee_id_fkey(full_name, email)"
    )
    .eq("project_id", projectId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: false })
    .returns<
      {
        id: string;
        project_id: string;
        title: string;
        description: string | null;
        status: TaskStatus;
        priority: TaskPriority;
        assignee_id: string | null;
        due_date: string | null;
        position: number;
        created_by: string;
        created_at: string;
        updated_at: string;
        assignee: { full_name: string | null; email: string } | null;
      }[]
    >();

  const todayIso = new Date().toISOString().slice(0, 10);

  return (data ?? []).map((row) => ({
    id: row.id,
    project_id: row.project_id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    assignee_id: row.assignee_id,
    assigneeName:
      row.assignee?.full_name?.trim() || row.assignee?.email || null,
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
