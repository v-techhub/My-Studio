"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { notifyNewProjectMessage } from "@/lib/email/notifications";

const sendMessageSchema = z.object({
  projectId: z.string().uuid("Invalid project ID."),
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(4000, "Message is too long (max 4,000 characters)."),
});

export interface SendMessageResult {
  ok?: boolean;
  id?: string;
  created_at?: string;
  error?: string;
}

export async function sendMessageAction(
  projectId: string,
  body: string
): Promise<SendMessageResult> {
  const parsed = sendMessageSchema.safeParse({ projectId, body });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Message cannot be empty.",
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

  const messageId = crypto.randomUUID();
  const nowIso = new Date().toISOString();

  const { error } = await supabase.from("messages").insert({
    id: messageId,
    project_id: parsed.data.projectId,
    sender_id: userId,
    body: parsed.data.body,
  });

  if (error) {
    return { error: error.message };
  }

  // Keep sender's read cursor up to date so their own message is never unread
  await supabase
    .from("project_members")
    .update({ last_read_at: nowIso })
    .eq("project_id", parsed.data.projectId)
    .eq("user_id", userId);

  revalidatePath(`/projects/${parsed.data.projectId}`);
  revalidatePath("/projects");
  revalidatePath("/dashboard");

  after(async () => {
    await notifyNewProjectMessage({
      projectId: parsed.data.projectId,
      senderId: userId,
      body: parsed.data.body,
    });
  });

  return { ok: true, id: messageId, created_at: nowIso };
}

export async function markProjectMessagesReadAction(
  projectId: string
): Promise<{ ok?: boolean; error?: string }> {
  if (!z.string().uuid().safeParse(projectId).success) {
    return { error: "Invalid project ID." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { ok: true };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("project_members")
    .update({ last_read_at: new Date().toISOString() })
    .eq("project_id", projectId)
    .eq("user_id", userId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { ok: true };
}
