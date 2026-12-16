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
    assignee_id: parsed.data.assigneeId,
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
      assignee_id: parsed.data.assigneeId,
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
