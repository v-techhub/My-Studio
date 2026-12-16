"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { getUserWorkspace } from "@/lib/dal/auth";
import { clientFormSchema, type ClientFormInput } from "./schemas";

export interface ClientActionResult {
  ok?: boolean;
  id?: string;
  error?: string;
}

export async function createClientAction(
  input: ClientFormInput
): Promise<ClientActionResult> {
  const parsed = clientFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check client details.",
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
        "No studio workspace found for your account. Complete onboarding or run the database migrations first.",
    };
  }

  const { data, error } = await supabase
    .from("clients")
    .insert({
      workspace_id: workspace.id,
      name: parsed.data.name,
      company: parsed.data.company,
      email: parsed.data.email,
      phone: parsed.data.phone,
      notes: parsed.data.notes,
    })
    .select("id")
    .single<{ id: string }>();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/clients");
  revalidatePath("/dashboard");
  revalidatePath("/projects");

  return { ok: true, id: data.id };
}

export async function updateClientAction(
  clientId: string,
  input: ClientFormInput
): Promise<ClientActionResult> {
  if (!z.string().uuid().safeParse(clientId).success) {
    return { error: "Invalid client ID." };
  }

  const parsed = clientFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check client details.",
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
    .from("clients")
    .update({
      name: parsed.data.name,
      company: parsed.data.company,
      email: parsed.data.email,
      phone: parsed.data.phone,
      notes: parsed.data.notes,
    })
    .eq("id", clientId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/dashboard");

  return { ok: true, id: clientId };
}

export async function toggleArchiveClientAction(
  clientId: string,
  archive: boolean
): Promise<ClientActionResult> {
  if (!z.string().uuid().safeParse(clientId).success) {
    return { error: "Invalid client ID." };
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
    .from("clients")
    .update({
      archived_at: archive ? new Date().toISOString() : null,
    })
    .eq("id", clientId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/dashboard");

  return { ok: true, id: clientId };
}
