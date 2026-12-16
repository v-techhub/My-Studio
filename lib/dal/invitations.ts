import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export interface ProjectInvitationItem {
  id: string;
  project_id: string;
  email: string;
  expires_at: string;
  isExpired: boolean;
  accepted_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export type InvitationPreviewStatus =
  | "valid"
  | "expired"
  | "revoked"
  | "accepted"
  | "not_found";

export interface InvitationPreview {
  status: InvitationPreviewStatus;
  project_id?: string;
  project_name?: string;
  workspace_name?: string;
  inviter_name?: string;
  invited_email?: string;
  expires_at?: string;
}

export async function getProjectInvitations(
  projectId: string
): Promise<ProjectInvitationItem[]> {
  if (!getSupabaseEnv().isConfigured) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("invitations")
    .select("id, project_id, email, expires_at, accepted_at, revoked_at, created_at")
    .eq("project_id", projectId)
    .is("revoked_at", null)
    .is("accepted_at", null)
    .order("created_at", { ascending: false })
    .returns<Omit<ProjectInvitationItem, "isExpired">[]>();

  const nowMs = Date.now();
  return (data ?? []).map((inv) => ({
    ...inv,
    isExpired: new Date(inv.expires_at).getTime() <= nowMs,
  }));
}

export async function getInvitationPreview(
  token: string
): Promise<InvitationPreview> {
  if (!getSupabaseEnv().isConfigured) {
    return { status: "not_found" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_invitation_preview", {
    p_token: token,
  });

  if (error || !data || typeof data !== "object") {
    return { status: "not_found" };
  }

  return data as InvitationPreview;
}
