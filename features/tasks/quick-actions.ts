"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

const toggleSchema = z.object({
  taskId: z.string().uuid(),
  nextStatus: z.enum(["todo", "done"]),
});

export async function toggleTaskDoneAction(
  taskId: string,
  nextStatus: "todo" | "done"
): Promise<{ ok?: boolean; error?: string }> {
  const parsed = toggleSchema.safeParse({ taskId, nextStatus });
  if (!parsed.success) {
    return { error: "Invalid task update." };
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
    .update({ status: parsed.data.nextStatus })
    .eq("id", parsed.data.taskId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/projects");
  return { ok: true };
}
