import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export interface ProjectMessageItem {
  id: string;
  project_id: string;
  sender_id: string;
  senderName: string;
  senderEmail: string;
  senderAvatarUrl: string | null;
  body: string;
  created_at: string;
}

export async function getProjectMessages(
  projectId: string
): Promise<ProjectMessageItem[]> {
  if (!getSupabaseEnv().isConfigured) return [];

  const supabase = await createClient();
  // Fetch the latest 200 messages descending, then reverse for chronological display
  const { data } = await supabase
    .from("messages")
    .select(
      "id, project_id, sender_id, body, created_at, sender:profiles!messages_sender_id_fkey(full_name, email, avatar_path)"
    )
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(200)
    .returns<
      {
        id: string;
        project_id: string;
        sender_id: string;
        body: string;
        created_at: string;
        sender: {
          full_name: string | null;
          email: string;
          avatar_path: string | null;
        } | null;
      }[]
    >();

  return (data ?? [])
    .reverse()
    .map((row) => ({
      id: row.id,
      project_id: row.project_id,
      sender_id: row.sender_id,
      senderName:
        row.sender?.full_name?.trim() || row.sender?.email || "Studio Member",
      senderEmail: row.sender?.email ?? "",
      senderAvatarUrl: row.sender?.avatar_path?.trim() || null,
      body: row.body,
      created_at: row.created_at,
    }));
}
