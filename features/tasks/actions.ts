"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  taskFormSchema,
  type TaskFormInput,
} from "./schemas";
import type { TaskPriority, TaskStatus } from "@/types/database";

export interface TaskActionResult {
  ok?: boolean;
  id?: string;
  error?: string;
}

function revalidateProjectPaths(projectId: string) {
  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/tasks`);
  revalidatePath("/projects");
  revalidatePath("/dashboard");
}

export async function createTaskAction(
  projectId: string,
  input: TaskFormInput
): Promise<TaskActionResult> {
  if (!z.string().uuid().safeParse(projectId).success) {
    return { error: "Invalid project ID." };
  }

  const parsed = taskFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check task details.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Your session expired. Please sign in again." };
  }

  const taskId = crypto.randomUUID();

  const { error } = await supabase.from("tasks").insert({
    id: taskId,
    project_id: projectId,
    title: parsed.data.title,
    description: parsed.data.description,
    status: parsed.data.status,
    priority: parsed.data.priority,
    phase: parsed.data.phase,
    assignee_id: parsed.data.assigneeId,
    start_date: parsed.data.startDate,
    due_date: parsed.data.dueDate,
    created_by: userId,
  });

  if (error) {
    return { error: error.message };
  }

  revalidateProjectPaths(projectId);
  return { ok: true, id: taskId };
}

export async function updateTaskAction(
  projectId: string,
  taskId: string,
  input: TaskFormInput
): Promise<TaskActionResult> {
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !z.string().uuid().safeParse(taskId).success
  ) {
    return { error: "Invalid task reference." };
  }

  const parsed = taskFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check task details.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("tasks")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      status: parsed.data.status,
      priority: parsed.data.priority,
      phase: parsed.data.phase,
      assignee_id: parsed.data.assigneeId,
      start_date: parsed.data.startDate,
      due_date: parsed.data.dueDate,
    })
    .eq("id", taskId)
    .eq("project_id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidateProjectPaths(projectId);
  return { ok: true, id: taskId };
}

export async function updateTaskStatusAction(
  projectId: string,
  taskId: string,
  status: TaskStatus
): Promise<TaskActionResult> {
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !z.string().uuid().safeParse(taskId).success ||
    !z.enum(TASK_STATUSES).safeParse(status).success
  ) {
    return { error: "Invalid task status update." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", taskId)
    .eq("project_id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidateProjectPaths(projectId);
  return { ok: true, id: taskId };
}

export async function updateTaskPriorityAction(
  projectId: string,
  taskId: string,
  priority: TaskPriority
): Promise<TaskActionResult> {
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !z.string().uuid().safeParse(taskId).success ||
    !z.enum(TASK_PRIORITIES).safeParse(priority).success
  ) {
    return { error: "Invalid priority update." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("tasks")
    .update({ priority })
    .eq("id", taskId)
    .eq("project_id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidateProjectPaths(projectId);
  return { ok: true, id: taskId };
}

export async function updateTaskAssigneeAction(
  projectId: string,
  taskId: string,
  assigneeId: string | null
): Promise<TaskActionResult> {
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !z.string().uuid().safeParse(taskId).success ||
    (assigneeId !== null && !z.string().uuid().safeParse(assigneeId).success)
  ) {
    return { error: "Invalid assignee update." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("tasks")
    .update({ assignee_id: assigneeId })
    .eq("id", taskId)
    .eq("project_id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidateProjectPaths(projectId);
  return { ok: true, id: taskId };
}

export async function updateTaskScheduleAction(
  projectId: string,
  taskId: string,
  schedule: {
    startDate: string | null;
    dueDate: string | null;
    phase?: string | null;
  }
): Promise<TaskActionResult> {
  const isoPattern = /^\d{4}-\d{2}-\d{2}$/;
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !z.string().uuid().safeParse(taskId).success ||
    (schedule.startDate !== null && !isoPattern.test(schedule.startDate)) ||
    (schedule.dueDate !== null && !isoPattern.test(schedule.dueDate))
  ) {
    return { error: "Invalid schedule update." };
  }

  if (
    schedule.startDate &&
    schedule.dueDate &&
    schedule.startDate > schedule.dueDate
  ) {
    return { error: "Start date must be on or before due date." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  const patch: Record<string, string | null> = {
    start_date: schedule.startDate,
    due_date: schedule.dueDate,
  };
  if (schedule.phase !== undefined) {
    const trimmed = schedule.phase?.trim() ?? "";
    patch.phase = trimmed.length > 0 ? trimmed.slice(0, 60) : null;
  }

  const { error } = await supabase
    .from("tasks")
    .update(patch)
    .eq("id", taskId)
    .eq("project_id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidateProjectPaths(projectId);
  return { ok: true, id: taskId };
}

export interface TaskReorderUpdate {
  id: string;
  position: number;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  phase?: string | null;
}

export async function reorderTasksAction(
  projectId: string,
  updates: TaskReorderUpdate[]
): Promise<TaskActionResult> {
  const schema = z
    .array(
      z.object({
        id: z.string().uuid(),
        position: z.number().int().min(0).max(100000),
        status: z.enum(TASK_STATUSES).optional(),
        priority: z.enum(TASK_PRIORITIES).optional(),
        assigneeId: z.string().uuid().nullable().optional(),
        phase: z.string().trim().max(60).nullable().optional(),
      })
    )
    .min(1)
    .max(200);

  const parsed = schema.safeParse(updates);
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !parsed.success
  ) {
    return { error: "Invalid board reorder payload." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  const results = await Promise.all(
    parsed.data.map((u) => {
      const patch: Record<string, string | number | null> = {
        position: u.position,
      };
      if (u.status !== undefined) patch.status = u.status;
      if (u.priority !== undefined) patch.priority = u.priority;
      if (u.assigneeId !== undefined) patch.assignee_id = u.assigneeId;
      if (u.phase !== undefined) {
        patch.phase = u.phase && u.phase.length > 0 ? u.phase : null;
      }
      return supabase
        .from("tasks")
        .update(patch)
        .eq("id", u.id)
        .eq("project_id", projectId);
    })
  );

  const failed = results.find((r) => r.error);
  if (failed?.error) {
    return { error: failed.error.message };
  }

  revalidateProjectPaths(projectId);
  return { ok: true };
}

export async function deleteTaskAction(
  projectId: string,
  taskId: string
): Promise<TaskActionResult> {
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !z.string().uuid().safeParse(taskId).success
  ) {
    return { error: "Invalid task reference." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .eq("project_id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidateProjectPaths(projectId);
  return { ok: true, id: taskId };
}
