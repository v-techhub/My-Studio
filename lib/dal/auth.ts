import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { Profile, Workspace } from "@/types/database";

export interface CurrentUser {
  id: string;
  email: string;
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

  const userId = claimsData.claims.sub;
  const email =
    typeof claimsData.claims.email === "string" ? claimsData.claims.email : "";

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle<Profile>();

  return {
    id: userId,
    email: profile?.email ?? email,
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
