import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { Profile, Workspace } from "@/types/database";

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  profile: Profile | null;
}

/**
 * Reads and verifies the current authenticated user's JWT claims via Supabase.
 * Returns null if unauthenticated or if Supabase env vars are not configured.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!getSupabaseEnv().isConfigured) {
    return null;
  }

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    return null;
  }

  const claims = claimsData.claims as Record<string, unknown>;
  const userId = String(claims.sub);
  const email = typeof claims.email === "string" ? claims.email : "";
  const userMeta =
    claims.user_metadata && typeof claims.user_metadata === "object"
      ? (claims.user_metadata as Record<string, unknown>)
      : {};

  const metaName =
    typeof userMeta.full_name === "string"
      ? userMeta.full_name
      : typeof userMeta.name === "string"
        ? userMeta.name
        : "";
  const metaAvatar =
    typeof userMeta.avatar_url === "string"
      ? userMeta.avatar_url
      : typeof userMeta.picture === "string"
        ? userMeta.picture
        : null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle<Profile>();

  const resolvedEmail = profile?.email || email;
  const resolvedName =
    profile?.full_name?.trim() ||
    metaName.trim() ||
    resolvedEmail.split("@")[0] ||
    "User";
  const resolvedAvatar = profile?.avatar_path?.trim() || metaAvatar;

  // Backfill OAuth avatar URL onto profiles.avatar_path so project teammates
  // can see this user's profile picture in tasks, messages, and team stacks.
  if (profile && !profile.avatar_path && metaAvatar) {
    void supabase
      .from("profiles")
      .update({ avatar_path: metaAvatar })
      .eq("id", userId);
  }

  return {
    id: userId,
    email: resolvedEmail,
    fullName: resolvedName,
    avatarUrl: resolvedAvatar,
    profile: profile ?? null,
  };
}

/**
 * Enforces authentication on the server and redirects to /login if absent.
 */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

/**
 * Returns the authenticated freelancer's workspace, or null if the user is a
 * client-only account without a workspace membership.
 */
export async function getUserWorkspace(
  userId: string
): Promise<Workspace | null> {
  if (!getSupabaseEnv().isConfigured) {
    return null;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("workspace_members")
    .select("workspace:workspaces(*)")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle<{ workspace: Workspace | null }>();

  return data?.workspace ?? null;
}
