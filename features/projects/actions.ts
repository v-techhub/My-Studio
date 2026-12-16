"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { getUserWorkspace } from "@/lib/dal/auth";
import {
  PROJECT_STATUSES,
  projectFormSchema,
  type ProjectFormInput,
} from "./schemas";
import type { ProjectStatus } from "@/types/database";

export interface ProjectActionResult {
  ok?: boolean;
  id?: string;
  error?: string;
}

export async function createProjectAction(
  input: ProjectFormInput
): Promise<ProjectActionResult> {
  const parsed = projectFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check project details.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured yet." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Your session expired. Please sign in again." };
  }

  const workspace = await getUserWorkspace(userId);
  if (!workspace) {
    return {
      error:
        "No studio workspace found. Complete onboarding or run the database migrations first.",
    };
  }

  const projectId = crypto.randomUUID();

  const { error } = await supabase.from("projects").insert({
    id: projectId,
    workspace_id: workspace.id,
    client_id: parsed.data.clientId,
    name: parsed.data.name,
    description: parsed.data.description,
    status: parsed.data.status,
    due_date: parsed.data.dueDate,
    created_by: userId,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  revalidatePath("/clients");

  return { ok: true, id: projectId };
}

export async function updateProjectAction(
  projectId: string,
  input: ProjectFormInput
): Promise<ProjectActionResult> {
  if (!z.string().uuid().safeParse(projectId).success) {
    return { error: "Invalid project ID." };
  }

  const parsed = projectFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check project details.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured yet." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Your session expired. Please sign in again." };
  }

  const { error } = await supabase
    .from("projects")
    .update({
      client_id: parsed.data.clientId,
      name: parsed.data.name,
      description: parsed.data.description,
      status: parsed.data.status,
      due_date: parsed.data.dueDate,
    })
    .eq("id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");
  revalidatePath("/clients");

  return { ok: true, id: projectId };
}

export async function updateProjectStatusAction(
  projectId: string,
  status: ProjectStatus
): Promise<ProjectActionResult> {
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !z.enum(PROJECT_STATUSES).safeParse(status).success
  ) {
    return { error: "Invalid status update." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured yet." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("projects")
    .update({ status })
    .eq("id", projectId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");

  return { ok: true, id: projectId };
}
